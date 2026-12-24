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

package tech.amak.portbuddy.server.tunnel;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.net.URI;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import org.junit.jupiter.api.Test;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;

import com.fasterxml.jackson.databind.ObjectMapper;

import tech.amak.portbuddy.common.tunnel.HttpTunnelMessage;
import tech.amak.portbuddy.server.db.entity.DomainEntity;
import tech.amak.portbuddy.server.db.entity.TunnelEntity;
import tech.amak.portbuddy.server.service.TunnelService;

class TunnelRegistryLeakTest {

    @Test
    void recordsOnlyTheFirstSuccessfulMatchedResponse() {
        final var activation = mock(TunnelActivation.class);
        final var registry = new TunnelRegistry(new ObjectMapper(), activation);
        final var entity = new TunnelEntity();
        entity.setId(UUID.randomUUID());
        final var domain = new DomainEntity();
        domain.setSubdomain("demo");
        entity.setDomain(domain);
        registry.register(entity, mock(WebSocketSession.class));
        final var pending = registry.getByTunnelId(entity.getId()).pending();
        final var message = new HttpTunnelMessage();
        message.setId("unmatched");
        message.setStatus(200);
        registry.onResponse(entity.getId(), message);
        message.setId("failure");
        pending.put(message.getId(), new CompletableFuture<>());
        message.setStatus(502);
        registry.onResponse(entity.getId(), message);
        verifyNoInteractions(activation);

        message.setStatus(200);
        for (int index = 0; index < 2; index++) {
            message.setId("success-" + index);
            pending.put(message.getId(), new CompletableFuture<>());
            registry.onResponse(entity.getId(), message);
        }
        verify(activation).recordSuccess(eq(entity.getId()), any());
    }


    @Test
    void clientDisconnectReleasesTunnelWithoutWritingToClosingSocket() throws Exception {
        final var mapper = new ObjectMapper();
        final var registry = new TunnelRegistry(mapper, mock(TunnelActivation.class));
        final var service = mock(TunnelService.class);
        final var handler = new TunnelWebSocketHandler(registry, mapper, service);
        final var entity = httpTunnel();
        final var socket = mock(WebSocketSession.class);
        when(socket.getUri()).thenReturn(URI.create("ws://localhost/api/http-tunnel/" + entity.getId()));
        when(socket.isOpen()).thenReturn(true);
        registry.register(entity, socket);

        handler.afterConnectionClosed(socket, CloseStatus.NORMAL);

        verify(socket, never()).sendMessage(any());
        verify(service).markClosed(entity.getId());
        assertNull(registry.getByTunnelId(entity.getId()));
        assertNull(registry.getBySubdomain("demo"));
    }

    @Test
    void lateDisconnectDoesNotCloseReconnectedSocket() {
        final var mapper = new ObjectMapper();
        final var registry = new TunnelRegistry(mapper, mock(TunnelActivation.class));
        final var service = mock(TunnelService.class);
        final var handler = new TunnelWebSocketHandler(registry, mapper, service);
        final var entity = httpTunnel();
        final var oldSocket = mock(WebSocketSession.class);
        when(oldSocket.getUri()).thenReturn(URI.create("ws://localhost/api/http-tunnel/" + entity.getId()));
        registry.register(entity, oldSocket);
        final var newSocket = mock(WebSocketSession.class);
        registry.register(entity, newSocket);

        handler.afterConnectionClosed(oldSocket, CloseStatus.NORMAL);

        verifyNoInteractions(service);
        assertSame(newSocket, registry.getBySubdomain("demo").session());
    }

    private TunnelEntity httpTunnel() {
        final var domain = new DomainEntity();
        domain.setSubdomain("demo");
        final var entity = new TunnelEntity();
        entity.setId(UUID.randomUUID());
        entity.setDomain(domain);
        return entity;
    }

    @Test
    void lateClosePreservesReplacementOnSameSubdomain() {
        final var registry = new TunnelRegistry(new ObjectMapper(), mock(TunnelActivation.class));
        final var previous = httpTunnel();
        final var replacement = httpTunnel();
        registry.register(previous, mock(WebSocketSession.class));
        registry.register(replacement, mock(WebSocketSession.class));

        registry.closeTunnel(previous.getId());

        assertSame(registry.getByTunnelId(replacement.getId()), registry.getBySubdomain("demo"));
    }

    @Test
    void shouldCloseBrowserSessionsWhenTunnelIsClosed() throws Exception {
        // Given
        final var mapper = new ObjectMapper();
        final var registry = new TunnelRegistry(mapper, mock(TunnelActivation.class));

        final var tunnelId = UUID.randomUUID();
        final var accountId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setSubdomain("test");
        final var tunnelEntity = new TunnelEntity();
        tunnelEntity.setId(tunnelId);
        tunnelEntity.setAccountId(accountId);
        tunnelEntity.setDomain(domain);

        final var tunnelSession = mock(WebSocketSession.class);
        when(tunnelSession.isOpen()).thenReturn(true);
        registry.register(tunnelEntity, tunnelSession);

        final var browserSession = mock(WebSocketSession.class);
        when(browserSession.isOpen()).thenReturn(true);
        final var connectionId = "conn-1";
        registry.registerBrowserWs(tunnelId, connectionId, browserSession);

        // Verify it is registered
        assert registry.getByTunnelId(tunnelId) != null;
        assert registry.getBySubdomain("test") != null;

        // When
        registry.closeTunnel(tunnelId);

        // Then - the browser session should be closed
        verify(browserSession).close();

        // And it should be removed from maps
        assert registry.getByTunnelId(tunnelId) == null;
        assert registry.getBySubdomain("test") == null;
    }

    @Test
    void shouldCleanupPendingRequestsOnTimeout() throws Exception {
        // Given
        final var mapper = new ObjectMapper();
        final var registry = new TunnelRegistry(mapper, mock(TunnelActivation.class));

        final var tunnelId = UUID.randomUUID();
        final var accountId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setSubdomain("test");
        final var tunnelEntity = new TunnelEntity();
        tunnelEntity.setId(tunnelId);
        tunnelEntity.setAccountId(accountId);
        tunnelEntity.setDomain(domain);

        final var tunnelSession = mock(WebSocketSession.class);
        when(tunnelSession.isOpen()).thenReturn(true);
        registry.register(tunnelEntity, tunnelSession);

        final var request = new tech.amak.portbuddy.common.tunnel.HttpTunnelMessage();
        request.setId("req-1");

        // When
        final var future = registry.forwardRequest("test", request, java.time.Duration.ofMillis(100));

        final var tunnel = registry.getByTunnelId(tunnelId);
        assert tunnel.pending().containsKey("req-1");

        // Wait for timeout
        Thread.sleep(200);

        // Then
        assert future.isCompletedExceptionally();
        assert !tunnel.pending().containsKey("req-1");
    }

    @Test
    void shouldCleanupBrowserReverseMapWhenUnregistered() {
        // Given
        final var mapper = new ObjectMapper();
        final var registry = new TunnelRegistry(mapper, mock(TunnelActivation.class));

        final var tunnelId = UUID.randomUUID();
        final var accountId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setSubdomain("test");
        final var tunnelEntity = new TunnelEntity();
        tunnelEntity.setId(tunnelId);
        tunnelEntity.setAccountId(accountId);
        tunnelEntity.setDomain(domain);

        final var tunnelSession = mock(WebSocketSession.class);
        when(tunnelSession.isOpen()).thenReturn(true);
        registry.register(tunnelEntity, tunnelSession);

        final var browserSession = mock(WebSocketSession.class);
        final var connectionId = "conn-1";
        registry.registerBrowserWs(tunnelId, connectionId, browserSession);

        final var tunnel = registry.getByTunnelId(tunnelId);
        assert tunnel.browserByConnection().containsKey(connectionId);
        assert tunnel.browserReverse().containsKey(browserSession);

        // When
        registry.unregisterBrowserWs(browserSession);

        // Then
        assert !tunnel.browserByConnection().containsKey(connectionId);
        assert !tunnel.browserReverse().containsKey(browserSession);
    }
}
