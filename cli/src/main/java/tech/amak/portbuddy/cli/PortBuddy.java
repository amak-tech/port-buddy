/*
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

package tech.amak.portbuddy.cli;

import static tech.amak.portbuddy.cli.utils.JsonUtils.MAPPER;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.jline.reader.EndOfFileException;
import org.jline.reader.UserInterruptException;

import com.fasterxml.jackson.core.JsonProcessingException;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import tech.amak.portbuddy.cli.config.ConfigurationService;
import tech.amak.portbuddy.cli.tunnel.HttpTunnelClient;
import tech.amak.portbuddy.cli.tunnel.NetTunnelClient;
import tech.amak.portbuddy.cli.ui.ConsoleUi;
import tech.amak.portbuddy.cli.ui.TunnelUi;
import tech.amak.portbuddy.cli.utils.HttpUtils;
import tech.amak.portbuddy.common.ClientConfig;
import tech.amak.portbuddy.common.TunnelType;
import tech.amak.portbuddy.common.dto.ExposeRequest;
import tech.amak.portbuddy.common.dto.ExposeResponse;
import tech.amak.portbuddy.common.dto.auth.RegisterOtpRequest;
import tech.amak.portbuddy.common.dto.auth.RegisterRequest;
import tech.amak.portbuddy.common.dto.auth.RegisterResponse;
import tech.amak.portbuddy.common.dto.auth.TokenExchangeRequest;
import tech.amak.portbuddy.common.dto.auth.TokenExchangeResponse;

/**
 * Main class for the PortBuddy CLI application.
 * Handles command-line argument parsing and coordinates tunnel exposure.
 */
public class PortBuddy {

    private static final int EXIT_OK = 0;
    private static final int EXIT_ERROR = 1;
    private static final int EXIT_USAGE = 2;

    private final ConfigurationService configurationService = ConfigurationService.INSTANCE;

    private String domain;
    private String portReservation;
    private String passcode;
    private boolean verbose;
    private boolean json;
    private final List<String> positionalArgs = new ArrayList<>();

    private final OkHttpClient http = HttpUtils.createClient().newBuilder()
        .callTimeout(20, TimeUnit.SECONDS).build();

    /**
     * Main entry point for the application.
     *
     * @param args command line arguments
     */
    static void main(final String[] args) {
        final var portBuddy = new PortBuddy();
        final var exitCode = portBuddy.execute(args);
        System.exit(exitCode);
    }

    /**
     * Parses arguments and executes the requested command.
     *
     * @param args command line arguments
     * @return exit code
     */
    public int execute(final String[] args) {
        json = List.of(args).contains("--json");
        try {
            return dispatch(args);
        } catch (final CliError error) {
            error.print(json);
            return error.isUsage() ? EXIT_USAGE : EXIT_ERROR;
        } catch (final EndOfFileException | UserInterruptException e) {
            CliError.authRequired().print(json);
            return EXIT_ERROR;
        } catch (final JsonProcessingException e) {
            CliError.invalidResponse().print(json);
            return EXIT_ERROR;
        } catch (final IOException e) {
            new CliError("IO_ERROR", "Port Buddy could not read or write local data.",
                "Check terminal input and permissions on ~/.port-buddy.", "/docs/cli-reference").print(json);
            return EXIT_ERROR;
        } catch (final InterruptedException e) {
            Thread.currentThread().interrupt();
            new CliError("INTERRUPTED", "The command was interrupted.",
                "Check existing tunnels before restarting.", "/app").print(json);
            return EXIT_ERROR;
        }
    }

    private int dispatch(final String[] args) throws IOException, InterruptedException {
        if (args.length == 0) {
            printHelp();
            return EXIT_USAGE;
        }

        var i = 0;
        while (i < args.length) {
            final var arg = args[i];
            if ("--json".equals(arg)) {
                i++;
                continue;
            }
            if ("-h".equals(arg) || "--help".equals(arg)) {
                if (json) {
                    System.out.println(MAPPER.createObjectNode().put("event", "help")
                        .put("url", configurationService.getConfig().getServerUrl() + "/agents"));
                } else {
                    printHelp();
                }
                return EXIT_OK;
            } else if ("-V".equals(arg) || "--version".equals(arg)) {
                if (json) {
                    System.out.println(MAPPER.createObjectNode().put("event", "version")
                        .put("version", resolveCliVersion()));
                } else {
                    printVersion();
                }
                return EXIT_OK;
            } else if ("-v".equals(arg) || "--verbose".equals(arg)) {
                this.verbose = true;
            } else if ("-d".equals(arg) || "--domain".equals(arg)) {
                if (++i < args.length && !args[i].startsWith("-")) {
                    this.domain = args[i];
                } else {
                    throw CliError.usage("--domain requires a value.");
                }
            } else if (arg.startsWith("--domain=")) {
                this.domain = arg.substring("--domain=".length());
            } else if ("-pr".equals(arg) || "--port-reservation".equals(arg)) {
                if (++i < args.length && !args[i].startsWith("-")) {
                    this.portReservation = args[i];
                } else {
                    throw CliError.usage("--port-reservation requires a value.");
                }
            } else if (arg.startsWith("--port-reservation=")) {
                this.portReservation = arg.substring("--port-reservation=".length());
            } else if ("-pc".equals(arg) || "--passcode".equals(arg)) {
                if (++i < args.length && !args[i].startsWith("-")) {
                    this.passcode = args[i];
                } else {
                    throw CliError.usage("--passcode requires a value.");
                }
            } else if (arg.startsWith("--passcode=")) {
                this.passcode = arg.substring("--passcode=".length());
            } else if ("-n".equals(arg) || "--no-request-log".equals(arg)) {
                configurationService.getConfig().setLogEnabled(false);
            } else if ("--stdin".equals(arg) && positionalArgs.equals(List.of("init"))) {
                positionalArgs.add(arg);
            } else if (arg.startsWith("-")) {
                throw CliError.usage("Unknown option. Check the flag and whether it requires a value.");
            } else {
                positionalArgs.add(arg);
            }
            i++;
        }

        if (positionalArgs.isEmpty()) {
            throw CliError.usage("Missing command or target. Try portbuddy 3000.");
        }
        return switch (positionalArgs.getFirst()) {
            case "init" -> {
                if (positionalArgs.size() != 2) {
                    throw CliError.usage("Provide one API token using portbuddy init --stdin.");
                }
                final var value = positionalArgs.getLast();
                final var token = "--stdin".equals(value)
                    ? new BufferedReader(new InputStreamReader(System.in)).readLine() : value;
                if (token == null || token.isBlank()) {
                    throw CliError.usage("Expected a non-empty API token from standard input.");
                }
                yield init(token);
            }
            case "list" -> {
                if (positionalArgs.size() != 1) {
                    throw CliError.usage("Use portbuddy list --json without a tunnel ID.");
                }
                System.out.println(LocalSession.list());
                yield EXIT_OK;
            }
            case "stop" -> {
                if (positionalArgs.size() != 2) {
                    throw CliError.usage("Use portbuddy stop <tunnelId> with the ID from portbuddy list --json.");
                }
                final UUID id;
                try {
                    id = UUID.fromString(positionalArgs.getLast());
                } catch (final IllegalArgumentException e) {
                    throw CliError.usage("Use the tunnelId from portbuddy list --json, not a port or public URL.");
                }
                if (!LocalSession.stop(id)) {
                    throw new CliError("NOT_FOUND", "No running local JSON session has this ID.",
                        "Run portbuddy list --json on the device where the tunnel was started.", "/app");
                }
                System.out.println(MAPPER.createObjectNode().put("event", "closed").put("tunnelId", id.toString()));
                yield EXIT_OK;
            }
            case "auth", "account" -> {
                if (!positionalArgs.equals(List.of("auth", "status")) && !positionalArgs.equals(List.of("account"))) {
                    throw CliError.usage("Use portbuddy auth status or portbuddy account.");
                }
                yield inspect("account".equals(positionalArgs.getFirst()));
            }
            default -> expose();
        };
    }

    private void printHelp() {
        System.out.println("Usage: portbuddy [options] [mode] [host:][port]");
        System.out.println("Expose local ports to public network (simple ngrok alternative).");
        System.out.println();
        System.out.println("Options:");
        System.out.println("  -d, --domain=<domain>       Requested domain (e.g. my-domain)");
        System.out.println("  -pr, --port-reservation=<name|port|host:port>");
        System.out.println("                              Use specific port reservation host:port for TCP/UDP");
        System.out.println("  -pc, --passcode=<passcode>  Passcode to secure HTTP tunnel (temporary for this tunnel)");
        System.out.println("  -n, --no-request-log        Disable request logging");
        System.out.println("  -v, --verbose               Verbose logging");
        System.out.println("  -h, --help                  Show this help message and exit.");
        System.out.println("  -V, --version               Print version information and exit.");
        System.out.println();
        System.out.println("Commands:");
        System.out.println("  init <apiToken> | --stdin   Save token (PORTBUDDY_API_TOKEN takes priority)");
        System.out.println("  --json                      Non-interactive JSON Lines, no request logs");
        System.out.println("  auth status | account       Validate credentials or inspect capacity");
        System.out.println("  list | stop <tunnelId>      Manage local --json tunnels");
        System.out.println();
        System.out.println("Examples:");
        System.out.println("  portbuddy 3000");
        System.out.println("  portbuddy tcp 5432");
        System.out.println("  portbuddy --domain=my-app 8080");
    }

    private void printVersion() {
        System.out.println("portbuddy " + resolveCliVersion());
    }

    private int init(final String apiToken) {
        try {
            configurationService.saveApiToken(apiToken);
            System.out.println(json ? MAPPER.createObjectNode().put("event", "saved") : "API token saved.");
            return EXIT_OK;
        } catch (final IOException e) {
            throw new CliError("TOKEN_SAVE_FAILED", "The API token could not be saved.",
                "Check write access to ~/.port-buddy or set PORTBUDDY_API_TOKEN privately.", "/docs/authentication");
        }
    }

    private ClientConfig connectionConfig() {
        final var config = configurationService.getConfig();
        if (config.getServerUrl() == null || okhttp3.HttpUrl.parse(config.getServerUrl()) == null) {
            throw new CliError("CONFIG_ERROR", "The Port Buddy server URL is missing or invalid.",
                "Check PORT_BUDDY_ENV and the CLI configuration, or reinstall the CLI.", "/install");
        }
        if (configurationService.isTokenReadFailed()) {
            throw new CliError("TOKEN_READ_FAILED", "Port Buddy could not read the saved token.",
                "Check ~/.port-buddy/token permissions or set PORTBUDDY_API_TOKEN privately.", "/docs/authentication");
        }
        return config;
    }

    private int inspect(final boolean account) throws IOException {
        final var config = connectionConfig();
        final var token = config.getApiToken();
        if (token == null || token.isBlank()) {
            throw CliError.authRequired();
        }
        final var jwt = exchangeApiTokenForJwt(config.getServerUrl(), token);
        if (!account) {
            System.out.println(MAPPER.createObjectNode().put("event", "auth").put("authenticated", true));
            return EXIT_OK;
        }
        final var request = new Request.Builder().url(config.getServerUrl() + "/api/expose/account")
            .header("Authorization", "Bearer " + jwt).build();
        final var data = MAPPER.readTree(send(request));
        if (!data.path("plan").isTextual() || !data.path("activeTunnels").isIntegralNumber()
            || !data.path("tunnelLimit").isIntegralNumber() || !data.path("tcpEnabled").isBoolean()) {
            throw CliError.invalidResponse();
        }
        final var result = MAPPER.createObjectNode().put("event", "account");
        for (final var field : List.of("plan", "subscriptionStatus", "activeTunnels",
            "tunnelLimit", "tcpEnabled")) {
            result.set(field, data.path(field));
        }
        System.out.println(result);
        return EXIT_OK;
    }

    private int expose() throws IOException, InterruptedException {
        final String modeStr;
        final String hostPortStr;
        if (positionalArgs.size() > 2) {
            throw CliError.usage("Too many arguments. Provide one target and an optional http, tcp or udp mode.");
        } else if (positionalArgs.size() == 1) {
            final var only = positionalArgs.getFirst().strip().toLowerCase(Locale.ROOT);
            if (List.of("tcp", "udp", "http").contains(only)) {
                throw CliError.usage("Specify a target after the tunnel mode, for example portbuddy udp 19132.");
            }
            modeStr = null; // default http
            hostPortStr = positionalArgs.get(0);
        } else {
            modeStr = positionalArgs.get(0);
            hostPortStr = positionalArgs.get(1);
        }

        final TunnelType mode;
        try {
            mode = TunnelType.from(modeStr);
        } catch (final IllegalArgumentException e) {
            throw CliError.usage("Unknown tunnel mode. Use http, tcp or udp before the target.");
        }
        if (mode != TunnelType.HTTP && (passcode != null || domain != null)) {
            throw CliError.usage("--domain and --passcode apply only to HTTP tunnels.");
        }
        if (mode == TunnelType.HTTP && portReservation != null) {
            throw CliError.usage("--port-reservation applies only to TCP and UDP tunnels.");
        }
        if (domain != null && domain.isBlank()) {
            throw CliError.usage("--domain requires a subdomain from your account.");
        }
        if (portReservation != null && portReservation.isBlank()) {
            throw CliError.usage("--port-reservation requires a reservation name, port or host:port.");
        }
        if (passcode != null && passcode.isBlank()) {
            throw CliError.usage("--passcode requires a non-empty value.");
        }
        final var hostPort = parseHostPort(hostPortStr, mode);
        if (hostPort == null || hostPort.port < 1 || hostPort.port > 65535) {
            throw CliError.usage("Use a port (1-65535), host:port or HTTP(S) origin without a path or credentials.");
        }

        final var config = connectionConfig();
        if (json && (config.getApiToken() == null || config.getApiToken().isBlank())) {
            throw CliError.authRequired();
        }
        ensureAuthenticated(config);
        final var jwt = exchangeApiTokenForJwt(config.getServerUrl(), config.getApiToken());

        if (mode == TunnelType.HTTP) {
            final var expose = callExposeTunnel(config.getServerUrl(), jwt,
                new ExposeRequest(mode, hostPort.scheme, hostPort.host, hostPort.port, domain, null, passcode));
            final var localInfo = String.format("%s://%s:%d", hostPort.scheme, hostPort.host, hostPort.port);
            final var publicInfo = expose.publicUrl();
            final var tunnelId = expose.tunnelId();
            if (publicInfo == null || publicInfo.isBlank() || tunnelId == null) {
                throw CliError.invalidResponse();
            }
            final TunnelUi ui = json ? new JsonSession(tunnelId, mode, localInfo)
                : new ConsoleUi(mode, localInfo, publicInfo);
            final var client = new HttpTunnelClient(
                config.getServerUrl(),
                tunnelId,
                hostPort.host,
                hostPort.port,
                hostPort.scheme,
                jwt,
                publicInfo,
                ui,
                verbose
            );

            return run(ui, client::runBlocking, client::close);
        } else {
            final var scheme = mode == TunnelType.UDP ? "udp" : "tcp";
            final var expose = callExposeTunnel(config.getServerUrl(), jwt,
                new ExposeRequest(mode, scheme, hostPort.host, hostPort.port, null, portReservation, null));
            if (expose.publicHost() == null || expose.publicHost().isBlank() || expose.publicPort() == null
                || expose.publicPort() < 1 || expose.publicPort() > 65535 || expose.tunnelId() == null) {
                throw CliError.invalidResponse();
            }
            final var localInfo = String.format("%s %s:%d", mode.name().toLowerCase(), hostPort.host, hostPort.port);
            final var publicInfo = String.format("%s:%d", expose.publicHost(), expose.publicPort());
            final var tunnelId = expose.tunnelId();
            // Use configured API server URL for the WebSocket control channel, not the public TCP host
            final var serverUri = URI.create(config.getServerUrl());
            final var wsHost = serverUri.getHost();
            final var wsPort = serverUri.getPort() == -1
                ? ("https".equalsIgnoreCase(serverUri.getScheme()) ? 443 : 80)
                : serverUri.getPort();
            final var secure = "https".equalsIgnoreCase(serverUri.getScheme());
            final TunnelUi ui = json
                ? new JsonSession(tunnelId, mode, scheme + "://" + hostPort.host + ":" + hostPort.port)
                : new ConsoleUi(mode, localInfo, publicInfo);
            final var tcpClient = new NetTunnelClient(
                wsHost,
                wsPort,
                secure,
                tunnelId,
                hostPort.host,
                hostPort.port,
                mode,
                expose.publicHost(),
                expose.publicPort(),
                jwt,
                ui,
                verbose);
            return run(ui, tcpClient::runBlocking, tcpClient::close);
        }
    }

    private int run(final TunnelUi ui, final Runnable connect, final Runnable close)
        throws IOException, InterruptedException {
        if (ui instanceof JsonSession session) {
            return session.run(connect, close);
        }
        final var console = (ConsoleUi) ui;
        final var thread = new Thread(connect, "port-buddy-client");
        console.setOnExit(close);
        try {
            console.start();
        } catch (final IllegalStateException e) {
            close.run();
            throw new CliError("TERMINAL_ERROR", "Port Buddy could not open the interactive terminal.",
                "Run the command in a terminal or add --json for non-interactive use.", "/agents");
        }
        thread.start();
        console.waitForExit();
        thread.join(2000);
        if (console.getFailure() != null) {
            throw console.getFailure();
        }
        System.out.println("\nThanks, bye!");

        return EXIT_OK;
    }

    private String send(final Request request) {
        try (var response = http.newCall(request).execute()) {
            final var body = response.body() == null ? "" : response.body().string();
            if (!response.isSuccessful()) {
                throw CliError.api(response.code(), body);
            }
            return body;
        } catch (final IOException e) {
            throw CliError.network();
        }
    }

    private String post(final String url, final Object payload, final String jwt) throws IOException {
        final var body = RequestBody.create(MAPPER.writeValueAsString(payload), MediaType.parse("application/json"));
        final var request = new Request.Builder().url(url).post(body);
        if (jwt != null) {
            request.header("Authorization", "Bearer " + jwt);
        }
        return send(request.build());
    }

    private ExposeResponse callExposeTunnel(final String baseUrl, final String jwt, final ExposeRequest request)
        throws IOException {
        final var url = baseUrl + "/api/expose/" + (request.tunnelType() == TunnelType.HTTP ? "http" : "net");
        final var response = MAPPER.readValue(post(url, request, jwt), ExposeResponse.class);
        if (response == null) {
            throw CliError.invalidResponse();
        }
        return response;
    }

    private String exchangeApiTokenForJwt(final String baseUrl, final String apiToken) throws IOException {
        final var payload = new TokenExchangeRequest(apiToken, resolveCliVersion());
        final var body = post(baseUrl + "/api/auth/token-exchange", payload, null);
        final var response = MAPPER.readValue(body, TokenExchangeResponse.class);
        if (response == null || response.getAccessToken() == null || response.getAccessToken().isBlank()
            || (response.getTokenType() != null && !response.getTokenType().isBlank()
                && !"Bearer".equalsIgnoreCase(response.getTokenType()))) {
            throw CliError.invalidResponse();
        }
        if (!response.getAccessToken().matches("[!-~]+")) {
            throw CliError.invalidResponse();
        }
        return response.getAccessToken();
    }

    private String resolveCliVersion() {
        final var pkg = PortBuddy.class.getPackage();
        final var impl = pkg == null ? null : pkg.getImplementationVersion();
        if (impl != null && !impl.isBlank()) {
            return impl.trim();
        }
        return "1.0";
    }

    private void ensureAuthenticated(final ClientConfig config) throws IOException {
        if (config.getApiToken() != null && !config.getApiToken().isBlank()) {
            return;
        }
        final var serverUrl = config.getServerUrl();
        final var action = ConsoleUi.promptInitialAction();
        final String token;
        if (action == ConsoleUi.InitialAction.INIT) {
            token = ConsoleUi.promptApiToken();
        } else {
            final var email = ConsoleUi.promptEmail();
            post(serverUrl + "/api/auth/register/request-otp", new RegisterOtpRequest(email), null);
            System.out.println("A 4-digit verification code has been sent to " + email + ".");
            final var otp = ConsoleUi.promptOtp();
            final var request = new RegisterRequest(email, null, ConsoleUi.promptPassword(), otp);
            final var body = post(serverUrl + "/api/auth/register", request, null);
            final var response = MAPPER.readValue(body, RegisterResponse.class);
            if (response == null) {
                throw CliError.invalidResponse();
            }
            if (!response.isSuccess()) {
                if ("Invalid or expired verification code".equals(response.getMessage())) {
                    throw new CliError("INVALID_OTP", "The verification code is invalid or expired.",
                        "Request a new code and enter the most recent one.", "/register");
                }
                if ("User already exists".equals(response.getMessage())) {
                    throw CliError.existingAccount();
                }
                throw CliError.api(response.getStatusCode(), null);
            }
            token = response.getApiKey();
        }
        if (token == null || token.isBlank()) {
            throw CliError.authRequired();
        }
        init(token);
        config.setApiToken(token);
    }

    private HostPort parseHostPort(final String arg, final TunnelType mode) {
        final var target = arg.strip();
        if (target.matches(":?[0-9]+")) {
            if (target.length() > 6) {
                return null;
            }
            final var port = Integer.parseInt(target.startsWith(":") ? target.substring(1) : target);
            return new HostPort("localhost", port, port == 443 ? "https" : "http");
        }

        // Only an origin can be forwarded. Never send URL credentials, paths or queries to the API or session log.
        final var explicitScheme = target.contains("://");
        final URI origin;
        try {
            origin = URI.create(explicitScheme ? target : "http://" + target);
        } catch (final IllegalArgumentException e) {
            return null;
        }
        if (origin.getScheme() == null) {
            return null;
        }
        final var scheme = origin.getScheme().toLowerCase(Locale.ROOT);
        if (origin.getHost() == null || origin.getRawUserInfo() != null || origin.getRawQuery() != null
            || origin.getRawFragment() != null || origin.getRawAuthority().endsWith(":")
            || (!origin.getRawPath().isEmpty() && !"/".equals(origin.getRawPath()))
            || (!"http".equals(scheme) && !"https".equals(scheme))) {
            return null;
        }
        if (mode != TunnelType.HTTP && (explicitScheme || origin.getPort() == -1)) {
            return null;
        }
        final int port = origin.getPort() == -1 ? ("https".equals(scheme) ? 443 : 80) : origin.getPort();
        return new HostPort(origin.getHost(), port, !explicitScheme && port == 443 ? "https" : scheme);
    }

    private record HostPort(String host, int port, String scheme) {
    }
}
