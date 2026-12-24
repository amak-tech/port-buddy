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

import java.io.IOException;
import java.util.ArrayList;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import okhttp3.HttpUrl;
import tech.amak.portbuddy.cli.config.ConfigurationService;

/** Safe, actionable diagnostics shared by terminal output and JSON Lines. */
public final class CliError extends RuntimeException {

    private static final String REFERENCE = "/docs/cli-reference";
    private static final String DOMAINS = "/app/domains";
    private static final String PORTS = "/app/ports";
    private static final String SUPPORT = "/contacts";

    private final ObjectNode data;

    CliError(final String code, final String message, final String hint, final String path) {
        this(code, message, hint, path, false);
    }

    private CliError(final String code, final String message, final String hint, final String path,
                     final boolean retryable) {
        super(message);
        data = MAPPER.createObjectNode().put("event", "error").put("code", code)
            .put("message", message).put("hint", hint).put("retryable", retryable);
        final var base = ConfigurationService.INSTANCE.getConfig().getServerUrl();
        final var url = base == null ? null : HttpUrl.parse(base);
        if (url != null && url.username().isEmpty() && url.password().isEmpty()
            && url.query() == null && url.fragment() == null) {
            data.put("actionUrl", base + path);
        }
    }

    static CliError usage(final String message) {
        return new CliError("INVALID_ARGUMENT", message, "Run portbuddy --help to check the syntax.", REFERENCE);
    }

    public boolean retryable() {
        return data.path("retryable").asBoolean();
    }

    boolean isUsage() {
        return "INVALID_ARGUMENT".equals(data.path("code").asText()) && !data.has("httpStatus");
    }

    static CliError existingAccount() {
        return new CliError("ACCOUNT_EXISTS", "This email already has an account.",
            "Sign in and create an API token, then use portbuddy init --stdin.", "/app/tokens");
    }

    static CliError authRequired() {
        return new CliError("AUTH_REQUIRED", "No API token is configured.",
            "Create a token in Access Tokens. Set PORTBUDDY_API_TOKEN privately or use portbuddy init --stdin.",
            "/app/tokens");
    }

    static CliError invalidResponse() {
        return new CliError("INVALID_RESPONSE", "Port Buddy returned an incomplete or unreadable response.",
            "Check the server URL and CLI version. Check existing tunnels before trying again.", "/install");
    }

    static CliError network() {
        return new CliError("NETWORK_ERROR", "Could not reach Port Buddy.",
            "Check your connection, DNS and proxy settings. Check existing tunnels before retrying.", "/app", true);
    }

    static CliError timeout() {
        return new CliError("CONNECT_TIMEOUT", "The tunnel was not confirmed within 30 seconds.",
            "Check WebSocket access and your network. Check existing tunnels before retrying.", "/app", true);
    }

    /** The proxy ended the handshake before confirming the assigned public port. */
    public static CliError portBindFailed() {
        return new CliError("PORT_BIND_FAILED", "The proxy could not open the assigned public port.",
            "Check the port reservation and retry later. Contact support if the same port keeps failing.", PORTS, true);
    }

    public static CliError closed() {
        return new CliError("SERVER_CLOSED", "The server closed the tunnel.",
            "Check the tunnel status and your account before starting another session.", "/app");
    }

    ObjectNode event() {
        return data.deepCopy();
    }

    void print(final boolean json) {
        if (json) {
            System.out.println(data);
            return;
        }
        System.err.printf("Error [%s] %s%n", data.path("code").asText(), getMessage());
        if (data.has("availableDomains")) {
            final var names = new ArrayList<String>();
            data.path("availableDomains").forEach(name -> names.add(name.asText()));
            System.err.println("Available domains: " + String.join(", ", names));
        }
        System.err.println("Hint: " + data.path("hint").asText());
        if (data.has("actionUrl")) {
            System.err.println(data.path("actionUrl").asText());
        }
    }

    /** Read only known codes and validated metadata. Never echo arbitrary response text or links. */
    public static CliError api(final int status, final String body) {
        JsonNode problem = MAPPER.createObjectNode();
        if (body != null && !body.isBlank()) {
            try {
                final var parsed = MAPPER.readTree(body);
                if (parsed != null && parsed.isObject()) {
                    problem = parsed;
                }
            } catch (final IOException ignored) {
                // A gateway may return HTML or plain text. The status is still useful.
            }
        }
        final var code = problem.path("code").asText();
        final var error = classify(status, code.isEmpty() ? legacyCode(problem) : code, problem);
        error.data.put("httpStatus", status);
        return error;
    }

    private static CliError classify(final int status, final String code, final JsonNode problem) {
        if (status == 400 && "An account already exists for this email".equals(problem.path("detail").asText())) {
            return existingAccount();
        }
        if (status == 402) {
            return subscription(code, problem);
        }
        if (status == 400 || status == 404 || status == 409 || status >= 500) {
            final var resource = resource(code, problem);
            if (resource != null) {
                return resource;
            }
        }
        return switch (status) {
            case 401 -> new CliError("AUTH_INVALID", "Port Buddy rejected the credentials.",
                "Check PORTBUDDY_API_TOKEN first. Replace a revoked token, then run portbuddy auth status --json.",
                "/app/tokens");
            case 403 -> new CliError("FORBIDDEN", switch (code) {
                    case "ACCOUNT_BLOCKED" -> "This account is blocked.";
                    case "ACCESS_BLOCKED" -> "Port Buddy blocked this connection for security reasons.";
                    default -> "This account or connection does not have access.";
                }, "Check the account and contact support if access is unexpected.", SUPPORT);
            case 404 -> new CliError("NOT_FOUND", "The server could not find the requested endpoint.",
                "Check the configured Port Buddy server and update the CLI if needed.", "/install");
            case 409 -> new CliError("RESOURCE_CONFLICT", "The requested tunnel resource is unavailable.",
                "Check active tunnels and choose a free domain or port reservation.", "/app");
            case 426 -> new CliError("UPGRADE_REQUIRED", "This CLI version is no longer supported.",
                "Update Port Buddy and verify the new version with portbuddy --version.", "/install");
            case 429 -> new CliError("RATE_LIMITED", "Too many requests to Port Buddy.",
                "Pause before retrying. Avoid repeated tunnel creation requests.", SUPPORT, true);
            case 400, 422 -> new CliError("INVALID_ARGUMENT", "The server rejected the request.",
                "Check the target, tunnel mode and options with portbuddy --help.", REFERENCE);
            default -> {
                final var temporary = status >= 500 || status == 408;
                yield new CliError(temporary ? "SERVICE_UNAVAILABLE" : "REQUEST_FAILED",
                    "Port Buddy could not complete the request (HTTP " + status + ").",
                    temporary ? "Check existing tunnels before retrying later. Contact support if this persists."
                        : "Check the server URL and CLI version. Contact support if needed.", SUPPORT, temporary);
            }
        };
    }

    private static CliError resource(final String code, final JsonNode problem) {
        return switch (code) {
            case "DOMAIN_NOT_FOUND" -> new CliError(code, "This account has no matching subdomain.",
                "Check the account and use --domain with a subdomain from Domains.", DOMAINS);
            case "DOMAIN_IN_USE" -> new CliError(code, "An active or pending tunnel already uses this domain.",
                "Choose a free --domain or ask the owner to release the existing tunnel.", DOMAINS);
            case "DOMAIN_UNAVAILABLE" -> new CliError(code, "The requested domain is missing or in use.",
                "Check this account's domains and choose a free one with --domain.", DOMAINS);
            case "NO_AVAILABLE_DOMAINS" -> new CliError(code, "This account has no unused domain for an HTTP tunnel.",
                "Add a domain or release one by stopping an unused tunnel you own.", DOMAINS);
            case "DOMAIN_REQUIRED" -> domainChoice(problem);
            case "INVALID_PORT_RESERVATION" -> new CliError(code, "Invalid port reservation.",
                "Use --port-reservation with a name, port or host:port. Ports range from 1 to 65535.", PORTS);
            case "PORT_RESERVATION_NOT_FOUND" -> new CliError(code, "This account has no matching port reservation.",
                "Check Ports and use --port-reservation with the saved name, port or host:port.", PORTS);
            case "PORT_RESERVATION_IN_USE" -> new CliError(code,
                "An active or pending tunnel already uses this port reservation.",
                "Select an unused port with --port-reservation or ask the owner to release this one.", PORTS);
            case "NO_AVAILABLE_PORTS" -> new CliError(code, "Port Buddy could not allocate a free public port.",
                "Check Ports for an unused reservation, or retry later if you need a new port.", PORTS, true);
            default -> null;
        };
    }

    private static CliError domainChoice(final JsonNode problem) {
        final var error = new CliError("DOMAIN_REQUIRED", "Several domains are available for this tunnel.",
            "Choose the intended subdomain and repeat the command with --domain <subdomain>.", DOMAINS);
        final var names = problem.path("availableDomains");
        if (names.isArray()) {
            for (final var name : names) {
                if (name.isTextual() && name.asText().matches("[a-zA-Z0-9][a-zA-Z0-9-]{0,62}")) {
                    error.data.withArray("availableDomains").add(name.asText());
                }
            }
        }
        return error;
    }

    private static CliError subscription(final String code, final JsonNode problem) {
        if ("TUNNEL_LIMIT_REACHED".equals(code)) {
            final var active = problem.path("activeTunnels");
            final var limit = problem.path("tunnelLimit");
            final var counts = active.isIntegralNumber() && limit.isIntegralNumber()
                && active.canConvertToLong() && limit.canConvertToInt() && active.asLong() >= 0 && limit.asInt() >= 0;
            final var message = counts ? "Tunnel limit reached (%d of %d in use)."
                .formatted(active.asLong(), limit.asInt()) : "All tunnel slots are in use.";
            final var error = new CliError(code, message,
                "Check active and pending tunnels. Stop an unused tunnel you own or ask an admin to add capacity.",
                "/app");
            if (counts) {
                error.data.put("activeTunnels", active.asLong()).put("tunnelLimit", limit.asInt());
            }
            return error;
        }
        if ("TCP_UPGRADE_REQUIRED".equals(code)) {
            final var price = problem.path("minimumMonthlyPrice");
            final var priced = price.isIntegralNumber() && price.canConvertToInt() && price.asInt() > 0
                && "USD".equals(problem.path("currency").asText());
            final var error = new CliError(code,
                priced ? "TCP tunnels start at $" + price.asInt() + "/month." : "TCP requires a paid plan.",
                "Ask an account admin about Developer or Team for TCP access.", "/app/billing");
            if (priced) {
                error.data.put("minimumMonthlyPrice", price.asInt()).put("currency", "USD");
            }
            return error;
        }
        return new CliError("SUBSCRIPTION_REQUIRED", "The account needs an active subscription.",
            "Ask an account admin to check subscription and payment status.", "/app/billing");
    }

    // Older servers returned only ProblemDetail.detail, sometimes with a 500 for a busy port.
    private static String legacyCode(final JsonNode problem) {
        final var detail = problem.path("detail").asText(problem.path("message").asText());
        if (detail.startsWith("Domain not found or unavailable")) {
            return "DOMAIN_UNAVAILABLE";
        }
        if (detail.startsWith("No available domains")) {
            return "NO_AVAILABLE_DOMAINS";
        }
        if (detail.startsWith("Multiple domains available")) {
            return "DOMAIN_REQUIRED";
        }
        if (detail.startsWith("Port reservation is currently in use")) {
            return "PORT_RESERVATION_IN_USE";
        }
        if (detail.startsWith("Port reservation not found") || detail.startsWith("Port reservation name or port")) {
            return "PORT_RESERVATION_NOT_FOUND";
        }
        if (detail.startsWith("Invalid --port-reservation")) {
            return "INVALID_PORT_RESERVATION";
        }
        if (detail.startsWith("Failed to create a new port reservation") || detail.equals("No available ports")) {
            return "NO_AVAILABLE_PORTS";
        }
        if (detail.startsWith("Tunnel limit reached")) {
            return "TUNNEL_LIMIT_REACHED";
        }
        if (detail.startsWith("TCP tunnels start at")) {
            return "TCP_UPGRADE_REQUIRED";
        }
        return "Account is blocked".equals(detail) ? "ACCOUNT_BLOCKED" : "";
    }
}
