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
import java.nio.channels.FileChannel;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.UUID;

import com.fasterxml.jackson.databind.node.ObjectNode;

/** Local JSON sessions. A live file lock avoids trusting stale process IDs after a crash. */
final class LocalSession implements AutoCloseable {

    private static final Path DIRECTORY = Path.of(System.getProperty("user.home"), ".port-buddy", "sessions");

    private final Path lock;
    private final Path state;
    private final Path signal;
    private final FileChannel owner;

    LocalSession(final UUID id) throws IOException {
        if (DIRECTORY.getFileSystem().supportedFileAttributeViews().contains("posix")) {
            Files.createDirectories(DIRECTORY, PosixFilePermissions.asFileAttribute(
                PosixFilePermissions.fromString("rwx------")));
        } else {
            Files.createDirectories(DIRECTORY);
        }
        lock = DIRECTORY.resolve(id + ".lock");
        state = DIRECTORY.resolve(id + ".json");
        signal = DIRECTORY.resolve(id + ".stop");
        owner = FileChannel.open(lock, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
        owner.lock();
    }

    synchronized void publish(final ObjectNode event) throws IOException {
        if (!owner.isOpen()) {
            return;
        }
        final var temp = Files.createTempFile(DIRECTORY, "status", ".tmp");
        try {
            Files.writeString(temp, event.toString());
            Files.move(temp, state, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    boolean stopping() {
        return !owner.isOpen() || Files.exists(signal);
    }

    private static boolean live(final String id) throws IOException {
        try (var channel = FileChannel.open(DIRECTORY.resolve(id + ".lock"), StandardOpenOption.WRITE);
             var acquired = channel.tryLock()) {
            return acquired == null;
        } catch (final NoSuchFileException ignored) {
            return false;
        }
    }

    private static boolean liveOrPrune(final String id, final Path state) throws IOException {
        // Only prune files we own. An active session holds the lock before it publishes its first state.
        if (!id.matches("[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}")) {
            return false;
        }
        final var lock = DIRECTORY.resolve(id + ".lock");
        try (var channel = FileChannel.open(lock, StandardOpenOption.CREATE, StandardOpenOption.WRITE);
             var acquired = channel.tryLock()) {
            if (acquired == null) {
                return true;
            }
            Files.deleteIfExists(state);
            Files.deleteIfExists(DIRECTORY.resolve(id + ".stop"));
        }
        Files.deleteIfExists(lock);
        return false;
    }

    static ObjectNode list() throws IOException {
        final var result = MAPPER.createObjectNode().put("event", "list");
        final var sessions = result.putArray("tunnels");
        if (Files.isDirectory(DIRECTORY)) {
            try (var files = Files.newDirectoryStream(DIRECTORY, "*.json")) {
                for (final var file : files) {
                    final var name = file.getFileName().toString();
                    if (liveOrPrune(name.substring(0, name.length() - 5), file)) {
                        try {
                            sessions.add(MAPPER.readTree(Files.readString(file)));
                        } catch (final NoSuchFileException ignored) {
                            // The process finished between the lock check and read.
                        }
                    }
                }
            }
        }
        return result;
    }

    static boolean stop(final UUID id) throws IOException, InterruptedException {
        if (!live(id.toString())) {
            return false;
        }
        final var signal = DIRECTORY.resolve(id + ".stop");
        Files.writeString(signal, "", StandardOpenOption.CREATE, StandardOpenOption.WRITE);
        for (var attempt = 0; attempt < 150; attempt++) {
            if (!live(id.toString())) {
                Files.deleteIfExists(signal);
                return true;
            }
            Thread.sleep(100);
        }
        throw new CliError("STOP_TIMEOUT", "The local tunnel did not stop within 15 seconds.",
            "Check portbuddy list --json and the terminal running this tunnel before retrying.", "/app");
    }

    @Override
    public synchronized void close() throws IOException {
        try (owner) {
            Files.deleteIfExists(state);
            Files.deleteIfExists(signal);
        }
        Files.deleteIfExists(lock);
    }
}
