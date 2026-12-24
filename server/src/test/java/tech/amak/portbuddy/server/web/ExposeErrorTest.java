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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import tech.amak.portbuddy.server.db.entity.AccountEntity;
import tech.amak.portbuddy.server.db.entity.UserEntity;
import tech.amak.portbuddy.server.db.repo.AccountRepository;
import tech.amak.portbuddy.server.db.repo.UserRepository;
import tech.amak.portbuddy.server.exception.ExposeException;
import tech.amak.portbuddy.server.exception.SubscriptionException;
import tech.amak.portbuddy.server.service.PortReservationService;
import tech.amak.portbuddy.server.service.TunnelService;
import tech.amak.portbuddy.server.web.advice.GlobalExceptionHandler;

class ExposeErrorTest {

    private final TunnelService tunnels = mock(TunnelService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        final var id = UUID.randomUUID();
        final var jwt = Jwt.withTokenValue("test").header("alg", "none").subject(id.toString())
            .claim("aid", id.toString()).build();
        SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwt));
        final var users = mock(UserRepository.class);
        final var accounts = mock(AccountRepository.class);
        when(users.findById(id)).thenReturn(Optional.of(new UserEntity()));
        when(accounts.findById(id)).thenReturn(Optional.of(new AccountEntity()));
        final var controller = new ExposeController(tunnels, users, accounts,
            mock(PortReservationService.class), mock(PasswordEncoder.class));
        mvc = MockMvcBuilders.standaloneSetup(controller).setControllerAdvice(new GlobalExceptionHandler())
            .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver()).build();
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void exposesDomainChoicesAsProblemFields() throws Exception {
        final var error = new ExposeException(HttpStatus.CONFLICT, "DOMAIN_REQUIRED", "Select a domain.");
        error.getBody().setProperty("availableDomains", List.of("one", "two"));
        when(tunnels.createHttpTunnel(any(), any(), any(), any(), any(), any())).thenThrow(error);
        mvc.perform(post("/api/expose/http").contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("DOMAIN_REQUIRED"))
            .andExpect(jsonPath("$.availableDomains[1]").value("two"));
    }

    @Test
    void exposesQuotaAtTheTimeOfRejection() throws Exception {
        when(tunnels.createNetTunnel(any(), any(), any(), any(), any(), any()))
            .thenThrow(new SubscriptionException(6L, 6));
        mvc.perform(post("/api/expose/net").contentType(MediaType.APPLICATION_JSON).content("{}"))
            .andExpect(status().isPaymentRequired()).andExpect(jsonPath("$.code").value("TUNNEL_LIMIT_REACHED"))
            .andExpect(jsonPath("$.activeTunnels").value(6)).andExpect(jsonPath("$.tunnelLimit").value(6));
    }
}
