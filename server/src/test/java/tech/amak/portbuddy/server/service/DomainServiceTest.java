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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import javax.naming.Context;
import javax.naming.NamingException;
import javax.naming.directory.BasicAttribute;
import javax.naming.directory.BasicAttributes;
import javax.naming.directory.DirContext;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.unit.DataSize;
import org.springframework.web.server.ResponseStatusException;

import tech.amak.portbuddy.server.client.SslServiceClient;
import tech.amak.portbuddy.server.config.AppProperties;
import tech.amak.portbuddy.server.db.entity.AccountEntity;
import tech.amak.portbuddy.server.db.entity.DomainEntity;
import tech.amak.portbuddy.server.db.entity.TunnelEntity;
import tech.amak.portbuddy.server.db.entity.TunnelStatus;
import tech.amak.portbuddy.server.db.entity.UserEntity;
import tech.amak.portbuddy.server.db.repo.DomainRepository;
import tech.amak.portbuddy.server.db.repo.TunnelRepository;
import tech.amak.portbuddy.server.db.repo.UserRepository;

@ExtendWith(MockitoExtension.class)
class DomainServiceTest {

    @Mock
    private DomainRepository domainRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TunnelRepository tunnelRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private SslServiceClient sslServiceClient;

    private DomainService domainService;
    private AccountEntity account;

    @BeforeEach
    void setUp() {
        final var gateway = new AppProperties.Gateway(
            "url",
            "portbuddy.dev",
            "https",
            "https://portbuddy.dev/404",
            "https://portbuddy.dev/passcode",
            DataSize.ofMegabytes(10));
        final var mail = new AppProperties.Mail("no-reply@localhost", "Port Buddy");
        final var portReservations =
            new AppProperties.PortReservations(new AppProperties.PortReservations.Range(40000, 60000));
        final var appProps = new AppProperties(
            gateway,
            null,
            null,
            mail,
            new AppProperties.Cli("1.0"),
            portReservations,
            null,
            null);

        domainService = new DomainService(
            domainRepository,
            tunnelRepository,
            appProps,
            passwordEncoder,
            sslServiceClient,
            userRepository);
        account = new AccountEntity();
        account.setId(UUID.randomUUID());
    }

    private static DomainEntity domainWithSubdomain(final String subdomain) {
        final var domain = new DomainEntity();
        domain.setId(UUID.randomUUID());
        domain.setSubdomain(subdomain);
        return domain;
    }

    @Test
    void resolveDomain_NoRequest_SoleAvailableDomain_ReturnsIt() {
        final var domain = domainWithSubdomain("dieta18-admin");
        when(domainRepository.findAllByAccount(account)).thenReturn(List.of(domain));
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(false);
        when(tunnelRepository.findUsedTunnel(account.getId(), "localhost", 80)).thenReturn(Optional.empty());

        final var resolved = domainService.resolveDomain(account, null, "localhost", 80);

        assertEquals(domain, resolved);
    }

    @Test
    void resolveDomain_NoRequest_AffinityMatch_ReturnsMatchedDomain() {
        final var glubokoe = domainWithSubdomain("glubokoe-admin");
        final var dieta18 = domainWithSubdomain("dieta18-admin");
        when(domainRepository.findAllByAccount(account)).thenReturn(List.of(glubokoe, dieta18));
        when(tunnelRepository.existsByDomainAndStatusNot(any(DomainEntity.class), eq(TunnelStatus.CLOSED)))
            .thenReturn(false);

        final var lastTunnel = new TunnelEntity();
        lastTunnel.setDomain(glubokoe);
        when(tunnelRepository.findUsedTunnel(account.getId(), "localhost", 8080)).thenReturn(Optional.of(lastTunnel));

        final var resolved = domainService.resolveDomain(account, null, "localhost", 8080);

        assertEquals(glubokoe, resolved);
    }

    @Test
    void resolveDomain_NoRequest_MultipleAvailableNoAffinity_ThrowsConflictInsteadOfGuessing() {
        final var glubokoe = domainWithSubdomain("glubokoe-admin");
        final var dieta18 = domainWithSubdomain("dieta18-admin");
        when(domainRepository.findAllByAccount(account)).thenReturn(List.of(glubokoe, dieta18));
        when(tunnelRepository.existsByDomainAndStatusNot(any(DomainEntity.class), eq(TunnelStatus.CLOSED)))
            .thenReturn(false);
        when(tunnelRepository.findUsedTunnel(account.getId(), "localhost", 80)).thenReturn(Optional.empty());

        final var ex = assertThrows(ResponseStatusException.class,
            () -> domainService.resolveDomain(account, null, "localhost", 80));
        assertEquals(409, ex.getStatusCode().value());
        assertEquals("DOMAIN_REQUIRED", ex.getBody().getProperties().get("code"));
        assertEquals(List.of("dieta18-admin", "glubokoe-admin"), ex.getBody().getProperties().get("availableDomains"));
    }

    @Test
    void resolveDomain_NoRequest_NoDomainsAvailable_ThrowsConflict() {
        when(domainRepository.findAllByAccount(account)).thenReturn(List.of());

        final var ex = assertThrows(ResponseStatusException.class,
            () -> domainService.resolveDomain(account, null, "localhost", 80));
        assertEquals("NO_AVAILABLE_DOMAINS", ex.getBody().getProperties().get("code"));
    }

    @Test
    void resolveDomain_ExplicitRequest_PendingTunnelBlocksDomain() {
        final var domain = domainWithSubdomain("dieta18-admin");
        when(domainRepository.findByAccountAndSubdomain(account, "dieta18-admin")).thenReturn(Optional.of(domain));
        // Domain has a non-CLOSED (e.g. PENDING) tunnel, so it must be treated as unavailable
        // even though it is not yet CONNECTED.
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(true);

        final var ex = assertThrows(ResponseStatusException.class,
            () -> domainService.resolveDomain(account, "dieta18-admin", "localhost", 80));
        assertEquals("DOMAIN_IN_USE", ex.getBody().getProperties().get("code"));
    }

    @Test
    void missingDomainHasDistinctCode() {
        final var ex = assertThrows(ResponseStatusException.class,
            () -> domainService.resolveDomain(account, "missing", "localhost", 80));
        assertEquals("DOMAIN_NOT_FOUND", ex.getBody().getProperties().get("code"));
    }

    @Test
    void resolveDomain_ExplicitRequest_Available_ReturnsIt() {
        final var domain = domainWithSubdomain("dieta18-admin");
        when(domainRepository.findByAccountAndSubdomain(account, "dieta18-admin")).thenReturn(Optional.of(domain));
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(false);

        final var resolved = domainService.resolveDomain(account, "dieta18-admin", "localhost", 80);

        assertEquals(domain, resolved);
    }

    @Test
    void createDomain_Success() {
        when(domainRepository.existsBySubdomainGlobal(anyString())).thenReturn(false);
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var domainOpt = domainService.createDomain(account);

        assertTrue(domainOpt.isPresent());
        final var domain = domainOpt.get();
        assertEquals("portbuddy.dev", domain.getDomain());
        assertNotNull(domain.getSubdomain());
        verify(domainRepository).save(any(DomainEntity.class));
    }

    @Test
    void createDomain_RetryOnCollision() {
        // First attempt collision, second success
        when(domainRepository.existsBySubdomainGlobal(anyString()))
            .thenReturn(true)
            .thenReturn(false);
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var domain = domainService.createDomain(account);

        assertTrue(domain.isPresent());
        // Called 3 times: 1st loop (collision), 2nd loop (success), post-loop check (success)
        verify(domainRepository, times(3)).existsBySubdomainGlobal(anyString());
    }

    @Test
    void updateDomain_Success() {
        final var id = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("old");
        domain.setAccount(account);

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(false);
        when(domainRepository.existsBySubdomainGlobal("new")).thenReturn(false);
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var updated = domainService.updateDomain(id, account, "new");

        assertEquals("new", updated.getSubdomain());
        verify(domainRepository).save(domain);
    }

    @Test
    void updateDomain_ActiveTunnel() {
        final var id = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("old");

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(true);

        assertThrows(RuntimeException.class, () -> domainService.updateDomain(id, account, "new"));
    }

    @Test
    void deleteDomain_Success() {
        final var id = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("foo");

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(tunnelRepository.existsByDomainAndStatusNot(domain, TunnelStatus.CLOSED)).thenReturn(false);

        domainService.deleteDomain(id, account);

        verify(domainRepository).delete(domain);
    }

    @Test
    void deleteCustomDomain_Success() {
        final var id = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setCustomDomain("custom.com");
        domain.setCnameVerified(true);
        domain.setAccount(account);

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));

        domainService.deleteCustomDomain(id, account);

        assertNull(domain.getCustomDomain());
        assertFalse(domain.isCnameVerified());
        verify(domainRepository).save(domain);
    }

    @Test
    void updateCustomDomain_NormalizesWhitespaceCaseAndTrailingDots() {
        final var id = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setAccount(account);
        domain.setCnameVerified(true);
        domain.setSslActive(true);

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var updated = domainService.updateCustomDomain(id, account, "  DrZ.Sites.BD.  ");

        assertEquals("drz.sites.bd", updated.getCustomDomain());
        assertFalse(updated.isCnameVerified());
        assertFalse(updated.isSslActive());
        verify(domainRepository).save(domain);
    }

    @Test
    void verifyCname_SuccessViaPublicDns() throws Exception {
        final var id = UUID.randomUUID();
        final var userId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("falcon-6204");
        domain.setDomain("portbuddy.dev");
        domain.setCustomDomain("drz.sites.bd");
        domain.setAccount(account);

        final var user = new UserEntity();
        user.setId(userId);
        user.setEmail("user@example.com");

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var dirContext = mock(DirContext.class);
        final var attrs = new BasicAttributes(true);
        attrs.put(new BasicAttribute("CNAME", "falcon-6204.portbuddy.dev."));
        when(dirContext.getAttributes(eq("drz.sites.bd."), any(String[].class))).thenReturn(attrs);

        final var spyService = spy(domainService);
        doReturn(dirContext).when(spyService).createDnsContext(any());

        final var verified = spyService.verifyCname(id, account, userId);

        assertTrue(verified.isCnameVerified());
        verify(domainRepository).save(domain);
        verify(sslServiceClient).submitJob("drz.sites.bd", "user@example.com", true);
        verify(dirContext).close();
    }

    @Test
    void verifyCname_FallbackWhenFirstDnsProviderFails() throws Exception {
        final var id = UUID.randomUUID();
        final var userId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("falcon-6204");
        domain.setDomain("portbuddy.dev");
        domain.setCustomDomain("drz.sites.bd");
        domain.setAccount(account);

        final var user = new UserEntity();
        user.setId(userId);
        user.setEmail("user@example.com");

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(domainRepository.save(any(DomainEntity.class))).thenAnswer(i -> i.getArguments()[0]);

        final var failingContext = mock(DirContext.class);
        when(failingContext.getAttributes(eq("drz.sites.bd."), any(String[].class)))
            .thenThrow(new NamingException("DNS server failure"));

        final var fallbackContext = mock(DirContext.class);
        final var attrs = new BasicAttributes(true);
        attrs.put(new BasicAttribute("CNAME", "falcon-6204.portbuddy.dev."));
        when(fallbackContext.getAttributes(eq("drz.sites.bd."), any(String[].class))).thenReturn(attrs);

        final var spyService = spy(domainService);
        doAnswer(invocation -> {
            final var env = invocation.<java.util.Hashtable<String, String>>getArgument(0);
            if ("dns:".equals(env.get(Context.PROVIDER_URL))) {
                return fallbackContext;
            }
            return failingContext;
        }).when(spyService).createDnsContext(any());

        final var verified = spyService.verifyCname(id, account, userId);

        assertTrue(verified.isCnameVerified());
        verify(failingContext).close();
        verify(fallbackContext).close();
        verify(sslServiceClient).submitJob("drz.sites.bd", "user@example.com", true);
    }

    @Test
    void verifyCname_ThrowsWhenAllDnsProvidersFailOrMismatch() throws Exception {
        final var id = UUID.randomUUID();
        final var userId = UUID.randomUUID();
        final var domain = new DomainEntity();
        domain.setId(id);
        domain.setSubdomain("falcon-6204");
        domain.setDomain("portbuddy.dev");
        domain.setCustomDomain("drz.sites.bd");
        domain.setAccount(account);

        final var user = new UserEntity();
        user.setId(userId);
        user.setEmail("user@example.com");

        when(domainRepository.findByIdAndAccount(id, account)).thenReturn(Optional.of(domain));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        final var dirContext = mock(DirContext.class);
        final var attrs = new BasicAttributes(true);
        attrs.put(new BasicAttribute("CNAME", "other-domain.portbuddy.dev."));
        when(dirContext.getAttributes(eq("drz.sites.bd."), any(String[].class))).thenReturn(attrs);

        final var spyService = spy(domainService);
        doReturn(dirContext).when(spyService).createDnsContext(any());

        final var ex = assertThrows(RuntimeException.class,
            () -> spyService.verifyCname(id, account, userId));
        assertTrue(ex.getMessage().contains("CNAME verification failed"));
        assertFalse(domain.isCnameVerified());
    }
}
