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

package tech.amak.portbuddy.cli.tunnel;

import java.io.IOException;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import tech.amak.portbuddy.cli.CliError;
import tech.amak.portbuddy.cli.utils.HttpUtils;

/**
 * Authenticated control channel for one exposed tunnel. Serialize connect and close reports so
 * shutdown waits for in-flight status changes, including a close initiated by a WebSocket callback.
 */
@Slf4j
@RequiredArgsConstructor
public final class TunnelControl {
    private final String serverUrl;
    private final UUID tunnelId;
    private final String authToken;
    private final OkHttpClient rest = HttpUtils.createClient().newBuilder()
        .callTimeout(4, TimeUnit.SECONDS).followRedirects(false).build();
    private boolean stopping;
    private boolean closed;

    Request socketRequest(final String type, final String query) {
        return request("/api/" + type + "-tunnel/" + tunnelId + query).build();
    }

    synchronized CliError connected() throws IOException {
        if (stopping) {
            return null;
        }
        closed = false;
        return post("connected");
    }

    void heartbeat() throws IOException {
        post("heartbeat");
    }

    synchronized void disconnected() {
        if (!closed && !stopping) {
            reportClosed();
        }
    }

    synchronized void close() {
        stopping = true;
        if (!closed) {
            reportClosed();
        }
        if (!closed) {
            System.err.println("Could not confirm tunnel closure. If the tunnel is still busy, retry shortly.");
        }
    }

    private void reportClosed() {
        try {
            closed = post("closed") == null;
        } catch (final IOException e) {
            log.debug("Could not report tunnel closure: {}", e.toString());
        }
    }

    private Request.Builder request(final String path) {
        return new Request.Builder().url(serverUrl + path).header("Authorization", "Bearer " + authToken);
    }

    private CliError post(final String action) throws IOException {
        final var body = RequestBody.create("{}", MediaType.parse("application/json"));
        final var request = request("/api/tunnels/" + tunnelId + "/" + action).post(body).build();
        try (final var response = rest.newCall(request).execute()) {
            if (response.isSuccessful()) {
                return null;
            }
            return CliError.api(response.code(), response.body() == null ? null : response.body().string());
        }
    }
}
