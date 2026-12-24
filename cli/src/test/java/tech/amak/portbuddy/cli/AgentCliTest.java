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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static tech.amak.portbuddy.cli.utils.JsonUtils.MAPPER;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.condition.DisabledOnOs;
import org.junit.jupiter.api.condition.OS;
import org.junit.jupiter.api.io.TempDir;

import com.fasterxml.jackson.databind.JsonNode;

import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.SocketPolicy;

@Timeout(40)
class AgentCliTest {

    @TempDir
    Path home;

    private Process start(final String token, final String... args) throws IOException {
        return startCli(true, token, args);
    }

    private Process startCli(final boolean json, final String token, final String... args) throws IOException {
        final var command = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
            "-Duser.home=" + home, "-cp", home + File.pathSeparator + System.getProperty("java.class.path"),
            PortBuddy.class.getName()));
        if (json) {
            command.add("--json");
        }
        command.addAll(List.of(args));
        final var builder = new ProcessBuilder(command);
        builder.environment().put("PORT_BUDDY_ENV", "fixture");
        builder.environment().put("PORTBUDDY_API_TOKEN", token);
        return builder.start();
    }

    private JsonNode result(final Process process, final int expected) throws Exception {
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            assertFalse(process.errorReader().lines().anyMatch(line -> line.contains("secret")));
            final var lines = process.inputReader().lines().toList();
            assertEquals(1, lines.size());
            assertFalse(lines.getFirst().contains("secret"));
            assertEquals(expected, process.exitValue());
            return MAPPER.readTree(lines.getFirst());
        } finally {
            process.destroyForcibly();
        }
    }

    private void configure(final MockWebServer server) throws IOException {
        Files.writeString(home.resolve("application-fixture.yml"), "serverUrl: http://localhost:" + server.getPort());
        server.enqueue(new MockResponse().setBody("{\"accessToken\":\"secret-jwt\"}"));
    }

    @Test
    void neverPromptsOrStopsAnUnknownSession() throws Exception {
        Files.writeString(home.resolve("application-fixture.yml"), "serverUrl: http://localhost:1");
        assertEquals("AUTH_REQUIRED", result(start("", "3000"), 1).path("code").asText());
        assertEquals("INVALID_ARGUMENT", result(start("", "tcp", "0"), 2).path("code").asText());
        assertEquals("NOT_FOUND", result(start("", "stop", UUID.randomUUID().toString()), 1).path("code").asText());
    }

    @Test
    void distinguishesLocalConfigurationTokenAndNetworkFailures() throws Exception {
        assertEquals("CONFIG_ERROR", result(start("secret", "account"), 1).path("code").asText());
        Files.writeString(home.resolve("application-fixture.yml"), "serverUrl: http://localhost:1/");
        final var network = result(start("secret", "auth", "status"), 1);
        assertEquals("NETWORK_ERROR", network.path("code").asText());
        assertEquals("http://localhost:1/app", network.path("actionUrl").asText());
        Files.createDirectories(home.resolve(".port-buddy/token"));
        assertEquals("TOKEN_READ_FAILED", result(start("", "3000"), 1).path("code").asText());
        assertEquals("INVALID_ARGUMENT", result(start("", "stop", "secret"), 2).path("code").asText());
    }

    @Test
    void environmentOverridesSavedTokenWithoutReplacingIt() throws Exception {
        final var init = start("", "init", "--stdin");
        try (var writer = init.outputWriter()) {
            writer.write("saved-secret");
        }
        assertEquals("saved", result(init, 0).path("event").asText());
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setBody("""
                {"plan":"Free","tcpEnabled":false,"activeTunnels":0,"tunnelLimit":1,"private":"secret"}
                """));
            final var account = result(start("env-secret", "account"), 0);
            assertEquals("Free", account.path("plan").asText());
            assertEquals(1, account.path("tunnelLimit").asInt());
            final var request = server.takeRequest();
            assertEquals("env-secret", MAPPER.readTree(request.getBody().readUtf8()).path("apiToken").asText());
            assertEquals("/api/expose/account", server.takeRequest().getPath());
            assertEquals("saved-secret", Files.readString(home.resolve(".port-buddy/token")));
        }
    }

    @Test
    void recognizesPlanRestrictionsWithoutEchoingTheResponse() throws Exception {
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setResponseCode(402).setBody("""
                {"code":"TCP_UPGRADE_REQUIRED","detail":"secret","currency":"USD","minimumMonthlyPrice":5}
                """));
            final var error = result(start("secret", "tcp", "5432"), 1);
            assertEquals("TCP_UPGRADE_REQUIRED", error.path("code").asText());
            assertEquals(5, error.path("minimumMonthlyPrice").asInt());
            assertEquals("USD", error.path("currency").asText());
            assertTrue(error.path("actionUrl").asText().endsWith("/app/billing"));
        }
    }

    private JsonNode failure(final int status, final String body, final String... args) throws Exception {
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setResponseCode(status).setBody(body));
            final var error = result(start("secret", args), 1);
            assertEquals("error", error.path("event").asText());
            assertEquals(status, error.path("httpStatus").asInt());
            assertTrue(error.path("retryable").isBoolean());
            assertFalse(error.path("hint").asText().isBlank());
            assertTrue(error.path("actionUrl").asText().startsWith("http://localhost:" + server.getPort() + "/"));
            return error;
        }
    }

    @Test
    void returnsDomainChoicesWithoutUntrustedTextOrLinks() throws Exception {
        final var error = failure(409, """
            {"code":"DOMAIN_REQUIRED","detail":"secret","actionUrl":"https://secret.invalid/",
             "availableDomains":["docs","demo-2","bad;secret","https://secret.invalid/",123]}
            """, "3000");
        assertEquals("DOMAIN_REQUIRED", error.path("code").asText());
        assertEquals(MAPPER.readTree("[\"docs\",\"demo-2\"]"), error.path("availableDomains"));
        assertTrue(error.path("hint").asText().contains("--domain"));
        assertTrue(error.path("actionUrl").asText().endsWith("/app/domains"));
        assertFalse(error.path("retryable").asBoolean());
    }

    @Test
    void surfacesReservationConflictAndCapacityInBothServerVersions() throws Exception {
        final var busy = failure(500, """
            {"detail":"Port reservation is currently in use: secret"}
            """, "tcp", "22", "-pr", "dev");
        assertEquals("PORT_RESERVATION_IN_USE", busy.path("code").asText());
        assertTrue(busy.path("actionUrl").asText().endsWith("/app/ports"));
        assertFalse(busy.path("retryable").asBoolean());
        final var ports = failure(503, "{\"code\":\"NO_AVAILABLE_PORTS\"}", "udp", "19132");
        assertEquals("NO_AVAILABLE_PORTS", ports.path("code").asText());
        assertTrue(ports.path("retryable").asBoolean());
        final var quota = failure(402, """
            {"code":"TUNNEL_LIMIT_REACHED","activeTunnels":1,"tunnelLimit":1}
            """, "3000");
        assertEquals(1, quota.path("activeTunnels").asInt());
        assertEquals(1, quota.path("tunnelLimit").asInt());
        assertTrue(quota.path("actionUrl").asText().endsWith("/app"));
        assertFalse(quota.path("retryable").asBoolean());
    }

    @Test
    void handlesInvalidResponsesAndRateLimitsWithoutLeakingContents() throws Exception {
        assertEquals("SERVICE_UNAVAILABLE", failure(502, "<html>secret</html>", "3000").path("code").asText());
        assertEquals("RATE_LIMITED", failure(429, "", "3000").path("code").asText());
        assertEquals("AUTH_INVALID", failure(401, "secret", "account").path("code").asText());
        assertEquals("SUBSCRIPTION_REQUIRED", failure(402, "null", "3000").path("code").asText());
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setBody("secret"));
            assertEquals("INVALID_RESPONSE", result(start("secret", "3000"), 1).path("code").asText());
        }
    }

    private String terminalFailure(final int status, final String body, final String... args) throws Exception {
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setResponseCode(status).setBody(body));
            final var cli = startCli(false, "secret", args);
            try {
                assertTrue(cli.waitFor(10, TimeUnit.SECONDS));
                assertEquals(1, cli.exitValue());
                assertTrue(cli.inputReader().lines().toList().isEmpty());
                final var output = String.join(" ", cli.errorReader().lines().toList());
                assertTrue(output.contains("Hint: "));
                assertTrue(output.contains("http://localhost:" + server.getPort()));
                assertFalse(output.contains("secret"));
                return output;
            } finally {
                cli.destroyForcibly();
            }
        }
    }

    @Test
    void explainsDomainPortAndQuotaErrorsOnStderr() throws Exception {
        final var domains = terminalFailure(409, "{\"code\":\"NO_AVAILABLE_DOMAINS\"}", "3000");
        assertTrue(domains.contains("Add a domain"));
        assertTrue(domains.contains("/app/domains"));
        final var port = terminalFailure(409, """
            {"code":"PORT_RESERVATION_IN_USE","detail":"secret"}
            """, "tcp", "22", "--port-reservation", "demo");
        assertTrue(port.contains("--port-reservation"));
        assertTrue(port.contains("/app/ports"));
        final var quota = terminalFailure(402, """
            {"code":"TUNNEL_LIMIT_REACHED","activeTunnels":6,"tunnelLimit":6}
            """, "3000");
        assertTrue(quota.contains("6 of 6"));
        assertTrue(quota.contains("Stop an unused tunnel"));
        assertTrue(terminalFailure(402, """
            {"code":"TCP_UPGRADE_REQUIRED","minimumMonthlyPrice":5,"currency":"USD"}
            """, "tcp", "22").contains("$5/month"));
    }

    @Test
    void rejectsAmbiguousAndSensitiveTargetsBeforeAuthentication() throws Exception {
        try (var server = new MockWebServer()) {
            configure(server);
            for (final var target : List.of("udp", "TCP", "http", "https://", "https://localhost/demo?key=secret",
                "localhost?key=secret", "http://secret@localhost", "localhost:3000/path", "localhost#secret",
                "localhost:", "65536", "https://localhost:443?secret")) {
                assertEquals("INVALID_ARGUMENT", result(start("secret", target), 2).path("code").asText(), target);
            }
            assertEquals("INVALID_ARGUMENT", result(start("secret", "tcp", "localhost"), 2).path("code").asText());
            assertEquals(0, server.getRequestCount());
            assertFalse(Files.exists(home.resolve(".port-buddy/sessions")));
        }
    }

    private JsonNode nextEvent(final Process tunnel) throws Exception {
        final var reader = tunnel.inputReader();
        final var deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!reader.ready() && tunnel.isAlive() && System.nanoTime() < deadline) {
            Thread.sleep(10);
        }
        assertTrue(reader.ready(), "Missing CLI event");
        return MAPPER.readTree(reader.readLine());
    }

    private String configureNet(final MockWebServer server) throws IOException {
        configure(server);
        final var id = UUID.randomUUID().toString();
        server.enqueue(new MockResponse().setBody("""
            {"tunnelId":"%s","publicHost":"demo.example","publicPort":45234}
            """.formatted(id)));
        server.enqueue(new MockResponse().withWebSocketUpgrade(new WebSocketListener() {
            @Override
            public void onOpen(final WebSocket socket, final Response response) {
                socket.send("""
                    {"kind":"WS","wsType":"EXPOSED","publicHost":"demo.example","publicPort":45234}
                    """);
            }

            @Override
            public void onClosing(final WebSocket socket, final int code, final String reason) {
                socket.close(code, reason);
            }
        }));
        return id;
    }

    @Test
    void tcpWaitsForSuccessfulRegistrationAfterTransientFailure() throws Exception {
        try (var server = new MockWebServer()) {
            final var id = configureNet(server);
            server.enqueue(new MockResponse().setSocketPolicy(SocketPolicy.DISCONNECT_AFTER_REQUEST));
            server.enqueue(new MockResponse().setResponseCode(503));
            server.enqueue(new MockResponse().setResponseCode(204));
            server.enqueue(new MockResponse());
            server.enqueue(new MockResponse());
            final var tunnel = start("secret", "tcp", "25565");
            try {
                final var ready = nextEvent(tunnel);
                assertEquals("ready", ready.path("event").asText());
                assertEquals("tcp://demo.example:45234", ready.path("publicUrl").asText());
                assertTrue(server.getRequestCount() >= 6);
                server.takeRequest();
                server.takeRequest();
                server.takeRequest();
                for (var i = 0; i < 3; i++) {
                    assertEquals("/api/tunnels/" + id + "/connected", server.takeRequest().getPath());
                }
                assertEquals("closed", result(start("", "stop", id), 0).path("event").asText());
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }

    @Test
    void reportsProxyFailureBeforePortExposureWithoutWaitingForTimeout() throws Exception {
        try (var server = new MockWebServer()) {
            configure(server);
            server.enqueue(new MockResponse().setBody("""
                {"tunnelId":"%s","publicHost":"demo.example","publicPort":45234}
                """.formatted(UUID.randomUUID())));
            server.enqueue(new MockResponse().withWebSocketUpgrade(new WebSocketListener() {
                @Override
                public void onOpen(final WebSocket socket, final Response response) {
                    socket.close(1011, "secret proxy detail");
                }
            }));
            server.enqueue(new MockResponse().setResponseCode(204));
            server.enqueue(new MockResponse().setResponseCode(204));
            final var error = result(start("secret", "udp", "19132"), 1);
            assertEquals("PORT_BIND_FAILED", error.path("code").asText());
            assertTrue(error.path("retryable").asBoolean());
            assertTrue(error.path("actionUrl").asText().endsWith("/app/ports"));
            assertFalse(error.has("publicUrl"));
        }
    }

    @Test
    void udpRejectsEarlyExposureWhenRegistrationIsDenied() throws Exception {
        try (var server = new MockWebServer()) {
            configureNet(server);
            server.enqueue(new MockResponse().setResponseCode(503));
            server.enqueue(new MockResponse().setResponseCode(403));
            server.enqueue(new MockResponse());
            final var error = result(start("secret", "udp", "19132"), 1);
            assertEquals("FORBIDDEN", error.path("code").asText());
            assertEquals(403, error.path("httpStatus").asInt());
            assertFalse(error.path("retryable").asBoolean());
            assertTrue(error.path("actionUrl").asText().endsWith("/contacts"));
            assertFalse(error.has("publicUrl"));
        }
    }

    private String configureHttp(final MockWebServer server) throws IOException {
        configure(server);
        final var id = UUID.randomUUID().toString();
        server.enqueue(new MockResponse().setBody("""
            {"tunnelId":"%s","publicUrl":"https://demo.example"}
            """.formatted(id)));
        return id;
    }

    private MockResponse httpSocket(final LinkedBlockingQueue<WebSocket> pings) {
        return new MockResponse().withWebSocketUpgrade(new WebSocketListener() {
            @Override
            public void onClosing(final WebSocket socket, final int code, final String reason) {
                socket.close(code, reason);
            }

            @Override
            public void onMessage(final WebSocket socket, final String message) {
                if (message.contains("PING")) {
                    pings.add(socket);
                }
            }
        });
    }

    private JsonNode confirm(final Process tunnel, final WebSocket socket) throws Exception {
        assertNotNull(socket, "Expected a tunnel PING");
        assertTrue(socket.send("{\"kind\":\"CTRL\",\"type\":\"PONG\"}"));
        final var ready = nextEvent(tunnel);
        assertEquals("ready", ready.path("event").asText());
        return ready;
    }

    @Test
    void resetsBackoffAfterEachConfirmedHttpConnection() throws Exception {
        try (var server = new MockWebServer()) {
            final var id = configureHttp(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            for (var i = 0; i < 7; i++) {
                server.enqueue(httpSocket(pings));
            }
            server.enqueue(new MockResponse().setResponseCode(204));
            final var tunnel = start("secret", "https://localhost:8443/");
            try {
                for (var i = 0; i < 6; i++) {
                    final var socket = pings.poll(5, TimeUnit.SECONDS);
                    assertEquals("https://localhost:8443", confirm(tunnel, socket).path("localUrl").asText());
                    assertTrue(socket.close(1001, "restart"));
                    assertEquals("reconnecting", nextEvent(tunnel).path("event").asText());
                }
                final var last = pings.poll(5, TimeUnit.SECONDS);
                Thread.sleep(350);
                assertEquals(id, confirm(tunnel, last).path("tunnelId").asText());
                assertEquals("closed", result(start("", "stop", id), 0).path("event").asText());
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }

    @Test
    @DisabledOnOs(OS.WINDOWS)
    void interruptWaitsForServerToReleaseHttpTunnel() throws Exception {
        checkInterrupt("http", false);
        checkInterrupt("http", true);
    }

    @Test
    @DisabledOnOs(OS.WINDOWS)
    void interruptWaitsForServerToReleaseNetTunnel() throws Exception {
        checkInterrupt("tcp", false);
        checkInterrupt("udp", true);
    }

    private void checkInterrupt(final String protocol, final boolean json) throws Exception {
        try (var server = new MockWebServer()) {
            final var http = "http".equals(protocol);
            final var id = http ? configureHttp(server) : configureNet(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            server.enqueue(http ? httpSocket(pings) : new MockResponse().setResponseCode(204));
            final var tunnel = startCli(json, "secret", protocol, "3000");
            try {
                for (var i = 0; i < 3; i++) {
                    assertNotNull(server.takeRequest(5, TimeUnit.SECONDS));
                }
                if (http) {
                    final var socket = pings.poll(5, TimeUnit.SECONDS);
                    assertNotNull(socket);
                    assertTrue(socket.send("{\"kind\":\"CTRL\",\"type\":\"PONG\"}"));
                } else {
                    assertEquals("/api/tunnels/" + id + "/connected", server.takeRequest().getPath());
                }
                if (json) {
                    assertEquals("ready", nextEvent(tunnel).path("event").asText());
                }
                final var signal = new ProcessBuilder("kill", "-INT", Long.toString(tunnel.pid())).start();
                assertEquals(0, signal.waitFor());
                final var close = server.takeRequest(5, TimeUnit.SECONDS);
                assertNotNull(close);
                assertEquals("POST", close.getMethod());
                assertEquals("/api/tunnels/" + id + "/closed", close.getPath());
                assertEquals("Bearer secret-jwt", close.getHeader("Authorization"));
                // Hold the response until we know the CLI cannot exit ahead of the server's commit.
                assertFalse(tunnel.waitFor(250, TimeUnit.MILLISECONDS));
                server.enqueue(new MockResponse().setResponseCode(204));
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
                assertEquals(http ? 4 : 5, server.getRequestCount());
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }

    @Test
    void warnsWithoutPrintingServerResponseWhenClosureIsUnconfirmed() throws Exception {
        try (var server = new MockWebServer()) {
            final var id = configureHttp(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            server.enqueue(httpSocket(pings));
            server.enqueue(new MockResponse().setResponseCode(503).setBody("secret"));
            final var tunnel = start("secret", "3000");
            try {
                confirm(tunnel, pings.poll(5, TimeUnit.SECONDS));
                assertEquals("closed", result(start("", "stop", id), 0).path("event").asText());
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
                final var errors = tunnel.errorReader().lines().toList();
                assertTrue(errors.stream().anyMatch(line -> line.contains("Could not confirm tunnel closure")));
                assertFalse(errors.stream().anyMatch(line -> line.contains("secret")));
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }

    @Test
    @DisabledOnOs(OS.WINDOWS)
    void removesSessionFilesOnSigterm() throws Exception {
        try (var server = new MockWebServer()) {
            configureHttp(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            server.enqueue(httpSocket(pings));
            server.enqueue(new MockResponse().setResponseCode(204));
            final var tunnel = start("secret", "3000");
            try {
                confirm(tunnel, pings.poll(5, TimeUnit.SECONDS));
                tunnel.destroy();
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
                try (var files = Files.list(home.resolve(".port-buddy/sessions"))) {
                    assertEquals(0, files.count());
                }
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }

    @Test
    void listPrunesCrashedSessionsAndPreservesUnrelatedFiles() throws Exception {
        try (var server = new MockWebServer()) {
            final var id = configureHttp(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            server.enqueue(httpSocket(pings));
            final var tunnel = start("secret", "3000");
            try {
                confirm(tunnel, pings.poll(5, TimeUnit.SECONDS));
            } finally {
                tunnel.destroyForcibly();
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
            }
            final var dir = home.resolve(".port-buddy/sessions");
            assertTrue(Files.exists(dir.resolve(id + ".json")));
            Files.createFile(dir.resolve(id + ".stop"));
            Files.createFile(dir.resolve("other.json"));
            assertTrue(result(start("", "list"), 0).path("tunnels").isEmpty());
            try (var files = Files.list(dir)) {
                assertEquals(List.of(dir.resolve("other.json")), files.toList());
            }
        }
    }

    @Test
    void waitsForPongAndStopsOnlyTheRequestedJsonSession() throws Exception {
        try (var server = new MockWebServer()) {
            final var id = configureHttp(server);
            final var pings = new LinkedBlockingQueue<WebSocket>();
            server.enqueue(httpSocket(pings));
            server.enqueue(new MockResponse().setResponseCode(204));
            final var tunnel = start("secret", "3000");
            try {
                final var socket = pings.poll(5, TimeUnit.SECONDS);
                assertFalse(tunnel.inputReader().ready());
                final var ready = confirm(tunnel, socket);
                assertEquals("https://demo.example", ready.path("publicUrl").asText());
                assertEquals(ready, result(start("", "list"), 0).path("tunnels").get(0));
                assertEquals("closed", result(start("", "stop", id), 0).path("event").asText());
                assertEquals("closed", nextEvent(tunnel).path("event").asText());
                assertTrue(tunnel.waitFor(5, TimeUnit.SECONDS));
                assertEquals(0, tunnel.exitValue());
            } finally {
                tunnel.destroyForcibly();
            }
        }
    }
}
