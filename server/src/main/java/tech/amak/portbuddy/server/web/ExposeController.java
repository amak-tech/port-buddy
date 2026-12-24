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

package tech.amak.portbuddy.server.web;

import static tech.amak.portbuddy.server.security.JwtService.resolveAccountId;
import static tech.amak.portbuddy.server.security.JwtService.resolveUserId;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tech.amak.portbuddy.common.dto.ExposeRequest;
import tech.amak.portbuddy.common.dto.ExposeResponse;
import tech.amak.portbuddy.server.config.AppProperties;
import tech.amak.portbuddy.server.db.entity.AccountEntity;
import tech.amak.portbuddy.server.db.entity.UserEntity;
import tech.amak.portbuddy.server.db.repo.AccountRepository;
import tech.amak.portbuddy.server.db.repo.UserRepository;
import tech.amak.portbuddy.server.service.DomainService;
import tech.amak.portbuddy.server.service.PortReservationService;
import tech.amak.portbuddy.server.service.TunnelService;

@RestController
@RequestMapping(path = "/api/expose", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
@Slf4j
public class ExposeController {

    private final AppProperties properties;
    private final TunnelService tunnelService;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final DomainService domainService;
    private final PortReservationService portReservationService;
    private final PasswordEncoder passwordEncoder;

    /**
     * CLI account summary without personal information, credentials or billing identifiers.
     */
    @GetMapping("/account")
    @Transactional(readOnly = true)
    public Capacity account(final @AuthenticationPrincipal Jwt jwt) {
        final var account = validateUser(jwt).account();
        final var tcp = tunnelService.isTcpEnabled(account);
        final var offer = switch (account.getPlan()) {
            case TEAM -> "Team";
            case PRO -> tcp ? "Developer" : "Free";
        };
        return new Capacity(offer, account.getSubscriptionStatus(), tunnelService.calculateTunnelLimit(account),
            tunnelService.activeCount(account), tcp);
    }

    public record Capacity(String plan, String subscriptionStatus, int tunnelLimit, long activeTunnels,
                           boolean tcpEnabled) {
    }

    /**
     * Creates a public HTTP endpoint to expose a local HTTP service by generating a unique
     * subdomain and tunnel ID. The method constructs a public URL based on the application
     * gateway settings and links it to the provided local service details (scheme, host, and port).
     *
     * @param request the details of the local HTTP service to expose, including the scheme,
     *                host, and port
     * @return an {@code ExposeResponse} containing the source (local service details),
     *     the generated public URL, tunnel ID, and subdomain information for the exposed service
     */
    @PostMapping("/http")
    @Transactional
    public ExposeResponse exposeHttp(final @AuthenticationPrincipal Jwt jwt,
                                     final @RequestBody ExposeRequest request,
                                     final @RequestHeader(value = "User-Agent", required = false) String userAgent,
                                     final HttpServletRequest httpServletRequest) {
        final var validatedUser = validateUser(jwt);
        final var account = validatedUser.account();
        final var user = validatedUser.user();

        final var domain = domainService.resolveDomain(
            account, request.domain(), request.host(), request.port());
        final var subdomain = domain.getSubdomain();
        final var gateway = properties.gateway();
        final var publicUrl = gateway.subdomainUrlTemplate().formatted(subdomain);
        final var source = "%s://%s:%s".formatted(request.scheme(), request.host(), request.port());

        final var apiKeyId = extractApiKeyId(jwt);
        final var clientIp = getClientIp(httpServletRequest);
        final var tunnel = tunnelService.createHttpTunnel(
            account,
            user.getId(),
            apiKeyId,
            request,
            publicUrl,
            domain,
            clientIp,
            userAgent);
        final var tunnelId = tunnel.getId();

        // If passcode provided, store temporary passcode hash on the tunnel entity
        if (request.passcode() != null && !request.passcode().isBlank()) {
            final var hash = passwordEncoder.encode(request.passcode());
            tunnelService.setTempPasscodeHash(tunnelId, hash);
        }
        return new ExposeResponse(source, publicUrl, null, null, tunnelId, subdomain);
    }

    /**
     * Allocates a public Net port to expose a local TCP or UDP service using the provided request
     * details. This method interacts with a TCP proxy client to assign a unique tunnel ID
     * and configure the TCP exposure.
     *
     * @param request the details of the local TCP or UDP service to expose, including the host,
     *                scheme, and port
     * @return an {@code ExposeResponse} containing the allocated public port, tunnel ID,
     *     and other relevant exposure details
     * @throws RuntimeException if the allocation of the public TCP or UDP port fails
     */
    @PostMapping("/net")
    @Transactional
    public ExposeResponse exposeNet(final @AuthenticationPrincipal Jwt jwt,
                                    final @RequestBody ExposeRequest request,
                                    final @RequestHeader(value = "User-Agent", required = false) String userAgent,
                                    final HttpServletRequest httpServletRequest) {

        final var validatedUser = validateUser(jwt);
        final var account = validatedUser.account();
        final var user = validatedUser.user();
        final var apiKeyId = validatedUser.apiKeyId();

        final var clientIp = getClientIp(httpServletRequest);

        // Pre-create tunnel and use its DB id as tunnelId
        final var tunnel = tunnelService.createNetTunnel(account, user.getId(), apiKeyId, request, clientIp, userAgent);
        final var tunnelId = tunnel.getId();

        // Resolve or validate reservation according to rules
        final var reservation = portReservationService.resolveForNetExpose(
            account,
            user,
            request.host(),
            request.port(),
            request.portReservation());

        // Link reservation to tunnel and set public host/port from it
        tunnelService.assignReservation(tunnelId, reservation);

        // Do not call net-proxy here. Return allocated details to CLI.
        return new ExposeResponse(
            "%s %s:%d".formatted(request.tunnelType().name().toLowerCase(), request.host(), request.port()),
            null,
            reservation.getPublicHost(),
            reservation.getPublicPort(),
            tunnelId,
            null);
    }

    private String extractApiKeyId(final Jwt jwt) {
        final var claim = jwt.getClaimAsString("akid");
        return claim == null || claim.isBlank() ? null : claim;
    }

    private ValidatedUser validateUser(final Jwt jwt) {
        final var userId = resolveUserId(jwt);
        final var accountId = resolveAccountId(jwt);
        final var user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        final var account = accountRepository.findById(accountId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found"));
        if (account.isBlocked()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is blocked");
        }

        final var apiKeyId = extractApiKeyId(jwt);

        return new ValidatedUser(user, account, apiKeyId);
    }

    private record ValidatedUser(UserEntity user, AccountEntity account, String apiKeyId) {
    }

    private String getClientIp(final HttpServletRequest request) {
        return request.getRemoteAddr();
    }
}
