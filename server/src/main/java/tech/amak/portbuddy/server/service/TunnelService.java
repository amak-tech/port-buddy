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

package tech.amak.portbuddy.server.service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tech.amak.portbuddy.common.Plan;
import tech.amak.portbuddy.common.TunnelType;
import tech.amak.portbuddy.common.dto.ExposeRequest;
import tech.amak.portbuddy.server.client.NetProxyClient;
import tech.amak.portbuddy.server.config.AppProperties;
import tech.amak.portbuddy.server.db.entity.AccountEntity;
import tech.amak.portbuddy.server.db.entity.DomainEntity;
import tech.amak.portbuddy.server.db.entity.PortReservationEntity;
import tech.amak.portbuddy.server.db.entity.TunnelEntity;
import tech.amak.portbuddy.server.db.entity.TunnelStatus;
import tech.amak.portbuddy.server.db.repo.AccountRepository;
import tech.amak.portbuddy.server.db.repo.TunnelRepository;
import tech.amak.portbuddy.server.exception.AccountBlockedException;
import tech.amak.portbuddy.server.exception.SubscriptionException;
import tech.amak.portbuddy.server.service.threatfox.ThreatFoxService;
import tech.amak.portbuddy.server.tunnel.TunnelRegistry;

@Service
@RequiredArgsConstructor
@Slf4j
public class TunnelService {

    public static final List<TunnelStatus> ACTIVE_STATUSES = List.of(TunnelStatus.CONNECTED, TunnelStatus.PENDING);

    private final TunnelRepository tunnelRepository;
    private final AccountRepository accountRepository;
    private final AppProperties properties;
    private final Optional<ThreatFoxService> threatfoxService;
    private final TunnelRegistry tunnelRegistry;
    private final NetProxyClient netProxyClient;
    private final IpBlacklistService ipBlacklistService;
    private final DomainService domainService;

    /**
     * Creates a new HTTP tunnel using the database entity id as the tunnel id.
     * The record is saved with a 'PENDING' status and returned id is used as the tunnel identifier.
     *
     * @param account   The account creating the tunnel.
     * @param userId    The unique identifier of the user creating the tunnel.
     * @param apiKeyId  The optional API key identifier associated with the tunnel.
     * @param request   The HTTP expose request containing details of the local HTTP service (scheme, host, port).
     * @param clientIp  The client IP address.
     * @param userAgent The client user agent.
     * @return the created tunnel id (same as entity id string)
     */
    @Transactional
    public TunnelEntity createHttpTunnel(final AccountEntity account,
                                         final UUID userId,
                                         final String apiKeyId,
                                         final ExposeRequest request,
                                         final String clientIp,
                                         final String userAgent) {
        checkTunnelLimit(account);
        final var domain = domainService.resolveDomain(account, request.domain(), request.host(), request.port());
        final var publicUrl = properties.gateway().subdomainUrlTemplate().formatted(domain.getSubdomain());
        return createTunnel(account.getId(), userId, apiKeyId, request, publicUrl, domain, clientIp, userAgent);
    }

    /**
     * Creates a pending TCP tunnel and returns its tunnel id (entity id).
     * Public host/port can be set later via {@link #updateTunnelPublicConnection(UUID, String, Integer)}.
     *
     * @param account   The account creating the tunnel.
     * @param userId    The unique identifier of the user creating the tunnel.
     * @param apiKeyId  The optional API key identifier associated with the tunnel.
     * @param request   The expose request containing details of the local service.
     * @param clientIp  The client IP address.
     * @param userAgent The client user agent.
     * @return the created tunnel id (same as entity id string)
     */
    @Transactional
    public TunnelEntity createNetTunnel(final AccountEntity account,
                                        final UUID userId,
                                        final String apiKeyId,
                                        final ExposeRequest request,
                                        final String clientIp,
                                        final String userAgent) {
        checkTunnelLimit(account);
        if (request.tunnelType() == TunnelType.TCP) {
            checkTcpAllowed(account);
        }
        return createTunnel(account.getId(), userId, apiKeyId, request, null, null, clientIp, userAgent);
    }

    private void checkSubscriptionStatus(final AccountEntity account) {
        if (account.isBlocked()) {
            throw new AccountBlockedException(
                "Account [%s] is blocked. Please contact support.".formatted(account.getId()));
        }
        final var status = account.getSubscriptionStatus();
        if (status == null) {
            // Allow Pro plan with 0 extra tunnels without an active subscription record
            if (account.getPlan() == Plan.PRO && account.getExtraTunnels() == 0) {
                return;
            }
            throw new SubscriptionException("No active subscription found. Please check your billing information.");
        }
        if (!"active".equals(status)) {
            throw new SubscriptionException(
                "Subscription is not active (current status: %s). Please check your billing information."
                    .formatted(status));
        }
    }

    /**
     * Determines whether an account is entitled to open TCP tunnels. TCP is a paid capability:
     * it is available to TEAM accounts (whose base plan is a paid commitment) and to any account
     * that has purchased at least {@code app.subscriptions.tcp-min-extra-tunnels} extra tunnels.
     *
     * @param account the account entity
     * @return {@code true} if the account may open TCP tunnels
     */
    public boolean isTcpEnabled(final AccountEntity account) {
        if (account.getPlan() == Plan.TEAM) {
            return true;
        }
        return account.getExtraTunnels() >= properties.subscriptions().tcpMinExtraTunnels();
    }

    /**
     * Builds the message shown when TCP is refused. Older CLIs print this verbatim, so it is a
     * conversion surface: it states the price and where to pay it rather than a tunnel-count
     * threshold the reader has to price up themselves. Mirrors the wording on the website —
     * see {@code web/src/config/plans.ts}, enforced by {@code PricingConsistencyTest}.
     *
     * @return a one-line explanation of what TCP costs and how to enable it
     */
    private String tcpUpgradeMessage() {
        final var subscriptions = properties.subscriptions();
        final var pricing = subscriptions.pricing();
        final var minExtra = subscriptions.tcpMinExtraTunnels();
        final var tcpPrice = pricing.monthly(minExtra * pricing.extraTunnelPrice());

        return "TCP tunnels start at %s (%d extra tunnels at %s each), or are included with the Team plan at %s. "
            .formatted(tcpPrice, minExtra, pricing.monthly(pricing.extraTunnelPrice()),
                pricing.monthly(pricing.teamPrice()))
            + "Upgrade: " + properties.gateway().url() + pricing.upgradePath();
    }

    private void checkTcpAllowed(final AccountEntity account) {
        if (!isTcpEnabled(account)) {
            log.info("event=tcp_upgrade_required");
            final var subscriptions = properties.subscriptions();
            final var pricing = subscriptions.pricing();
            final var minimum = Math.min(pricing.teamPrice(),
                subscriptions.tcpMinExtraTunnels() * pricing.extraTunnelPrice());
            throw new SubscriptionException("TCP_UPGRADE_REQUIRED", tcpUpgradeMessage(), minimum);
        }
    }

    /**
     * Returns the same snapshot used for admission, including pending tunnels.
     */
    public long activeCount(final AccountEntity account) {
        return tunnelRepository.countByAccountIdAndStatusIn(account.getId(), ACTIVE_STATUSES);
    }

    private void checkTunnelLimit(final AccountEntity account) {
        // Serialize admission and resource selection until the expose transaction commits.
        accountRepository.findByIdForUpdate(account.getId());
        checkSubscriptionStatus(account);
        final var currentTunnels = activeCount(account);

        final int totalLimit = calculateTunnelLimit(account);

        if (currentTunnels >= totalLimit) {
            throw new SubscriptionException(currentTunnels, totalLimit);
        }
    }

    /**
     * Calculates the total tunnel limit for an account (base plan limit + extra tunnels).
     *
     * @param account the account entity
     * @return the total number of allowed tunnels
     */
    public int calculateTunnelLimit(final AccountEntity account) {
        final var plan = account.getPlan();

        final var baseLimit = properties.subscriptions().tunnels().base().get(plan);

        return baseLimit + account.getExtraTunnels();
    }

    /**
     * Checks if the account exceeds its tunnel limit and closes excess tunnels if necessary.
     * Tunnels are closed starting from the ones with no heartbeat or the oldest heartbeat.
     *
     * @param account the account entity to check
     */
    @Transactional
    public void enforceTunnelLimit(final AccountEntity account) {
        final int limit = calculateTunnelLimit(account);
        closeExcessTunnels(account, limit);
    }

    /**
     * Closes all active tunnels for the given account.
     *
     * @param account the account entity
     */
    @Transactional
    public void closeAllTunnels(final AccountEntity account) {
        closeExcessTunnels(account, 0);
    }

    /**
     * Disconnects the live session before marking an operator-closed tunnel as closed.
     * Propagate proxy errors to the caller instead of reporting a false success.
     */
    public void closeTunnel(final TunnelEntity tunnel) {
        if (tunnel.getStatus() != TunnelStatus.CLOSED) {
            disconnect(tunnel);
            tunnel.setStatus(TunnelStatus.CLOSED);
            tunnelRepository.save(tunnel);
        }
    }

    private void disconnect(final TunnelEntity tunnel) {
        if (tunnel.getType() == TunnelType.HTTP) {
            tunnelRegistry.closeTunnel(tunnel.getId());
        } else {
            netProxyClient.closeTunnel(tunnel.getId());
        }
    }

    private void closeExcessTunnels(final AccountEntity account, final int limit) {
        final List<TunnelEntity> activeTunnels = tunnelRepository
            .findByAccountIdAndStatusInOrderByLastHeartbeatAtAscCreatedAtAsc(account.getId(), ACTIVE_STATUSES);

        if (activeTunnels.size() > limit) {
            final int toClose = activeTunnels.size() - limit;
            log.info("Account {} has {} active tunnels (limit={}). Closing {} tunnels.",
                account.getId(), activeTunnels.size(), limit, toClose);

            for (int i = 0; i < toClose; i++) {
                final var tunnel = activeTunnels.get(i);
                final var tunnelId = tunnel.getId();
                log.info("Closing tunnel: tunnelId={} accountId={} type={}",
                    tunnelId, account.getId(), tunnel.getType());
                try {
                    disconnect(tunnel);
                } catch (final Exception e) {
                    log.warn("Failed to close active tunnel {}: {}", tunnelId, e.toString());
                }
                tunnel.setStatus(TunnelStatus.CLOSED);
                tunnelRepository.save(tunnel);
            }
        }
    }

    private TunnelEntity createTunnel(final UUID accountId,
                                      final UUID userId,
                                      final String apiKeyId,
                                      final ExposeRequest request,
                                      final String publicUrl,
                                      final DomainEntity domain,
                                      final String clientIp,
                                      final String userAgent) {

        ipBlacklistService.assertNotBlacklisted(clientIp);

        threatfoxService.ifPresent(threatfox -> {
            threatfox.checkThreat(request.host(), request.port());
            threatfox.checkThreat(clientIp, request.port());
        });

        final var tunnel = new TunnelEntity();

        tunnel.setId(UUID.randomUUID());
        tunnel.setType(request.tunnelType());
        tunnel.setStatus(TunnelStatus.PENDING);
        tunnel.setAccountId(accountId);
        tunnel.setUserId(userId);
        tunnel.setLocalScheme(request.scheme());
        tunnel.setLocalHost(request.host());
        tunnel.setLocalPort(request.port());
        tunnel.setPublicUrl(publicUrl);
        tunnel.setDomain(domain);
        tunnel.setClientIp(clientIp);
        tunnel.setUserAgent(userAgent);

        if (apiKeyId != null && !apiKeyId.isBlank()) {
            tunnel.setApiKeyId(UUID.fromString(apiKeyId));
        }

        // Ensure non-null timestamps for created_at/updated_at to satisfy DB NOT NULL constraints
        // in case the persistence provider performs an update instead of insert for a new entity.
        tunnel.setCreatedAt(OffsetDateTime.now());
        tunnel.setUpdatedAt(OffsetDateTime.now());

        tunnelRepository.save(tunnel);

        log.info("Created pending {} tunnel record tunnelId={} accountId={} userId={}",
            tunnel.getType(), tunnel.getId(), accountId, userId);

        return tunnel;
    }

    /**
     * Updates public host and port for a TCP tunnel identified by tunnelId.
     *
     * @param tunnelId   The tunnel id (entity id string)
     * @param publicHost Public host allocated by TCP proxy
     * @param publicPort Public port allocated by TCP proxy
     */
    @Transactional
    public void updateTunnelPublicConnection(final UUID tunnelId,
                                             final String publicHost,
                                             final Integer publicPort) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            entity.setPublicHost(publicHost);
            entity.setPublicPort(publicPort);
            tunnelRepository.save(entity);
        });
    }

    /**
     * Updates the tunnel with selected port reservation and sets public host/port from reservation.
     */
    @Transactional
    public void assignReservation(final UUID tunnelId, final PortReservationEntity reservation) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            entity.setPortReservation(reservation);
            entity.setPublicHost(reservation.getPublicHost());
            entity.setPublicPort(reservation.getPublicPort());
            tunnelRepository.save(entity);
        });
    }

    /**
     * Retrieves a tunnel entity based on the provided tunnel ID.
     *
     * @param tunnelId The unique identifier of the tunnel to retrieve.
     * @return An {@code Optional} containing the {@code TunnelEntity} if found, or an empty Optional if not found.
     */
    public Optional<TunnelEntity> findByTunnelId(final UUID tunnelId) {
        return Optional.ofNullable(tunnelId)
            .flatMap(tunnelRepository::findById);
    }

    /**
     * Sets a temporary passcode hash on the tunnel entity.
     */
    @Transactional
    public void setTempPasscodeHash(final UUID tunnelId, final String hash) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            entity.setTempPasscodeHash(hash);
            tunnelRepository.save(entity);
        });
    }

    /**
     * Returns the temporary passcode hash for a tunnel, if present.
     */
    public Optional<String> getTempPasscodeHash(final UUID tunnelId) {
        return findByTunnelId(tunnelId).map(TunnelEntity::getTempPasscodeHash);
    }

    /**
     * Updates the status of a tunnel to 'CONNECTED' and sets its last heartbeat
     * timestamp to the current time. This method retrieves the tunnel from the
     * repository using the provided tunnel ID and applies the updates if the
     * tunnel is found.
     *
     * @param tunnelId The unique identifier of the tunnel to update. If null or
     *                 the tunnel is not found, no action is taken.
     */
    // REQUIRES_NEW so a failed subscription/entitlement re-check rolls back only this call and does not
    // poison an ambient transaction (e.g. TunnelWebSocketHandler#afterConnectionEstablished), letting that
    // caller catch the exception and tear the connection down cleanly.
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void markConnected(final UUID tunnelId) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            accountRepository.findById(entity.getAccountId())
                .ifPresent(account -> {
                    checkSubscriptionStatus(account);
                    // Re-check TCP entitlement on (re)connect so tunnels created before the TCP
                    // paywall (or before the account lost entitlement) cannot be re-established for free.
                    // Heartbeat intentionally skips this, so a currently-live CLI keeps running until
                    // it disconnects; the block takes effect on the next connect.
                    if (entity.getType() == TunnelType.TCP) {
                        checkTcpAllowed(account);
                    }
                });

            entity.setStatus(TunnelStatus.CONNECTED);
            entity.setLastHeartbeatAt(OffsetDateTime.now());
            tunnelRepository.save(entity);
        });
    }

    /**
     * Updates the last heartbeat timestamp of a tunnel to the current time. This method
     * retrieves the tunnel from the repository using the provided tunnel ID and updates
     * the last heartbeat timestamp if the tunnel is found.
     *
     * @param tunnelId The unique identifier of the tunnel whose heartbeat should be updated.
     *                 If null or the tunnel is not found, no action is taken.
     */
    @Transactional
    public void heartbeat(final UUID tunnelId) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            accountRepository.findById(entity.getAccountId())
                .ifPresent(this::checkSubscriptionStatus);

            entity.setLastHeartbeatAt(OffsetDateTime.now());
            entity.setStatus(TunnelStatus.CONNECTED);
            tunnelRepository.save(entity);
        });
    }

    /**
     * Updates the status of a tunnel to 'CLOSED'. This method retrieves the tunnel
     * from the repository using the provided tunnel ID and updates the status if
     * the tunnel is found.
     *
     * @param tunnelId The unique identifier of the tunnel to be marked as closed.
     *                 If null or the tunnel is not found, no action is taken.
     */
    @Transactional
    public void markClosed(final UUID tunnelId) {
        findByTunnelId(tunnelId).ifPresent(entity -> {
            entity.setStatus(TunnelStatus.CLOSED);
            tunnelRepository.save(entity);
        });
    }
}
