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
import java.util.UUID;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

import com.fasterxml.jackson.databind.node.ObjectNode;

import tech.amak.portbuddy.cli.ui.TunnelUi;
import tech.amak.portbuddy.common.TunnelType;

/** The main thread serializes lifecycle events. No request URLs or payloads are logged. */
final class JsonSession implements TunnelUi {

    private final UUID id;
    private final TunnelType mode;
    private final String local;
    private final LinkedBlockingQueue<ObjectNode> events = new LinkedBlockingQueue<>();
    private final AtomicBoolean connected = new AtomicBoolean();
    private boolean finished;

    JsonSession(final UUID id, final TunnelType mode, final String local) {
        this.id = id;
        this.mode = mode;
        this.local = local;
    }

    private ObjectNode event(final String name) {
        return MAPPER.createObjectNode().put("event", name).put("tunnelId", id.toString())
            .put("protocol", mode.name().toLowerCase()).put("localUrl", local);
    }

    @Override
    public void ready(final String endpoint) {
        if (connected.compareAndSet(false, true)) {
            events.add(event("ready").put("publicUrl", mode == TunnelType.HTTP
                ? endpoint : mode.name().toLowerCase() + "://" + endpoint));
        }
    }

    @Override
    public void disconnected() {
        if (connected.getAndSet(false)) {
            events.add(event("reconnecting"));
        }
    }

    @Override
    public void stop() {
        events.add(event("closed"));
    }

    @Override
    public void rejected(final CliError error) {
        events.add(event("error").setAll(error.event()));
    }

    int run(final Runnable connect, final Runnable close) throws IOException, InterruptedException {
        final var session = new LocalSession(id);
        final var hook = new Thread(() -> {
            try {
                finish(session, close);
            } catch (final IOException e) {
                System.err.println("Could not remove local tunnel state.");
            }
        }, "port-buddy-shutdown");
        final var client = new Thread(connect, "port-buddy-client");
        final int result;
        try {
            Runtime.getRuntime().addShutdownHook(hook);
            session.publish(event("connecting"));
            client.start();
            result = monitor(session);
        } finally {
            finish(session, close);
            try {
                Runtime.getRuntime().removeShutdownHook(hook);
            } catch (final IllegalStateException ignored) {
                // Shutdown is already running. The hook shares the same cleanup path.
            }
            client.join(2000);
        }
        if (result == 0) {
            System.out.println(event("closed"));
        }
        return result;
    }

    private synchronized void finish(final LocalSession session, final Runnable close) throws IOException {
        if (!finished) {
            finished = true;
            try (session) {
                close.run();
            }
        }
    }

    private int monitor(final LocalSession session) throws IOException, InterruptedException {
        var deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30);
        while (!session.stopping()) {
            final var next = events.poll(200, TimeUnit.MILLISECONDS);
            if (next != null) {
                final var type = next.path("event").asText();
                if ("closed".equals(type)) {
                    return 0;
                }
                session.publish(next);
                System.out.println(next);
                if ("error".equals(type)) {
                    return 1;
                }
                deadline = "ready".equals(type) ? 0 : System.nanoTime() + TimeUnit.SECONDS.toNanos(30);
            }
            if (deadline != 0 && System.nanoTime() - deadline >= 0) {
                System.out.println(event("error").setAll(CliError.timeout().event()));
                return 1;
            }
        }
        return 0;
    }

    @Override
    public void onHttpLog(final String method, final String url, final int status) {
    }

    @Override
    public void onBytesIn(final long bytes) {
    }

    @Override
    public void onBytesOut(final long bytes) {
    }
}
