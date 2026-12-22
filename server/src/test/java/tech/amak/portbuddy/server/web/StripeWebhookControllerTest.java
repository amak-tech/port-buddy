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
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.util.unit.DataSize;

import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.model.checkout.Session;

import tech.amak.portbuddy.common.Plan;
import tech.amak.portbuddy.server.config.AppProperties;
import tech.amak.portbuddy.server.db.entity.AccountEntity;
import tech.amak.portbuddy.server.db.entity.UserAccountEntity;
import tech.amak.portbuddy.server.db.entity.UserEntity;
import tech.amak.portbuddy.server.db.repo.AccountRepository;
import tech.amak.portbuddy.server.db.repo.StripeEventRepository;
import tech.amak.portbuddy.server.mail.EmailService;
import tech.amak.portbuddy.server.security.ApiTokenAuthFilter;
import tech.amak.portbuddy.server.security.Oauth2SuccessHandler;
import tech.amak.portbuddy.server.service.StripeService;
import tech.amak.portbuddy.server.service.StripeWebhookService;
import tech.amak.portbuddy.server.service.TunnelService;

@WebMvcTest(StripeWebhookController.class)
@AutoConfigureMockMvc(addFilters = false)
class StripeWebhookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AccountRepository accountRepository;

    @MockitoBean
    private StripeEventRepository stripeEventRepository;

    @MockitoBean
    private EmailService emailService;

    @MockitoBean
    private TunnelService tunnelService;

    @MockitoBean
    private StripeWebhookService stripeWebhookService;

    @MockitoBean
    private StripeService stripeService;

    @MockitoBean
    private ApiTokenAuthFilter apiTokenAuthFilter;

    @MockitoBean
    private Oauth2SuccessHandler oauth2SuccessHandler;

    @MockitoBean
    private AppProperties appProperties;

    @BeforeEach
    void setUp() {
        when(appProperties.gateway()).thenReturn(new AppProperties.Gateway(
            "http://localhost:8080", "localhost", "http", "/404", "/passcode", DataSize.ofMegabytes(10)
        ));
        when(appProperties.stripe()).thenReturn(new AppProperties.Stripe(
            "whsec_test", "sk_test", new AppProperties.Stripe.PriceIds("pro", "team", "extra")
        ));
    }

    @Test
    void handleInvoicePaymentFailed_shouldSendEmail() throws Exception {
        final var customerId = "cus_123";
        final var account = new AccountEntity();
        account.setId(UUID.randomUUID());
        account.setStripeCustomerId(customerId);
        account.setPlan(Plan.PRO);

        final var user = new UserEntity();
        user.setId(UUID.randomUUID());
        user.setEmail("test@example.com");
        user.setFirstName("Test");
        final var userAccount = new UserAccountEntity(user, account, java.util.Set.of());
        account.setUsers(List.of(userAccount));

        when(accountRepository.findByStripeCustomerId(customerId)).thenReturn(Optional.of(account));
        when(stripeEventRepository.existsById(anyString())).thenReturn(false);

        final var invoice = new Invoice();
        invoice.setCustomer(customerId);
        invoice.setAmountDue(1000L);
        invoice.setCurrency("usd");

        final var event = mock(Event.class);
        when(event.getId()).thenReturn("evt_123");
        when(event.getType()).thenReturn("invoice.payment_failed");

        final var deserializer = mock(EventDataObjectDeserializer.class);
        when(deserializer.getObject()).thenReturn(Optional.of(invoice));
        when(event.getDataObjectDeserializer()).thenReturn(deserializer);

        when(stripeWebhookService.constructEvent(anyString(), anyString(), any())).thenReturn(event);

        mockMvc.perform(post("/api/webhooks/stripe")
                .header("Stripe-Signature", "sig")
                .content("{}")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk());

        verify(stripeEventRepository).queuePaymentAlerts("evt_123");
        verify(emailService).sendTemplate(
            eq("test@example.com"),
            eq("Payment Failed - Port Buddy"),
            eq("email/payment-failed"),
            anyMap()
        );
    }

    @Test
    void enqueueSuccessfulPaymentOnlyOnceAndIgnoreInvoicePaid() throws Exception {
        final var event = mock(Event.class);
        when(stripeWebhookService.constructEvent(anyString(), anyString(), any())).thenReturn(event);
        when(event.getId()).thenReturn("evt_payment");
        when(event.getType()).thenReturn("invoice.payment_succeeded");
        when(stripeEventRepository.existsById("evt_payment")).thenReturn(false, true);

        final var request = post("/api/webhooks/stripe").header("Stripe-Signature", "sig")
            .content("{}").contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpect(status().isOk());
        mockMvc.perform(request).andExpect(status().isOk());
        verify(stripeEventRepository).queuePaymentAlerts("evt_payment");

        when(event.getId()).thenReturn("evt_paid");
        when(event.getType()).thenReturn("invoice.paid");
        mockMvc.perform(request).andExpect(status().isOk());
        verify(stripeEventRepository, never()).queuePaymentAlerts("evt_paid");
    }

    @Test
    void handleSubscriptionDeleted_shouldSendEmail() throws Exception {
        final var customerId = "cus_123";
        final var account = new AccountEntity();
        account.setId(UUID.randomUUID());
        account.setStripeCustomerId(customerId);
        account.setPlan(Plan.PRO);
        account.setSubscriptionStatus("active");

        final var user = new UserEntity();
        user.setId(UUID.randomUUID());
        user.setEmail("test@example.com");
        user.setFirstName("Test");
        final var userAccount = new UserAccountEntity(user, account, java.util.Set.of());
        account.setUsers(List.of(userAccount));

        when(accountRepository.findByStripeCustomerId(customerId)).thenReturn(Optional.of(account));
        when(stripeEventRepository.existsById(anyString())).thenReturn(false);

        final var subscription = new Subscription();
        subscription.setCustomer(customerId);
        subscription.setStatus("canceled");

        final var event = mock(Event.class);
        when(event.getId()).thenReturn("evt_456");
        when(event.getType()).thenReturn("customer.subscription.deleted");

        final var deserializer = mock(EventDataObjectDeserializer.class);
        when(deserializer.getObject()).thenReturn(Optional.of(subscription));
        when(event.getDataObjectDeserializer()).thenReturn(deserializer);

        when(stripeWebhookService.constructEvent(anyString(), anyString(), any())).thenReturn(event);

        mockMvc.perform(post("/api/webhooks/stripe")
                .header("Stripe-Signature", "sig")
                .content("{}")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk());

        verify(emailService).sendTemplate(
            eq("test@example.com"),
            eq("Subscription Canceled - Port Buddy"),
            eq("email/subscription-canceled"),
            anyMap()
        );

        org.junit.jupiter.api.Assertions.assertEquals("active", account.getSubscriptionStatus());
        org.junit.jupiter.api.Assertions.assertEquals(Plan.PRO, account.getPlan());
        org.junit.jupiter.api.Assertions.assertNull(account.getStripeSubscriptionId());
    }

    @Test
    void handleCheckoutSessionCompleted_withOldSubscription_shouldCancelOldSubscription() throws Exception {
        final var accountId = UUID.randomUUID();
        final var oldSubId = "sub_old";
        final var newSubId = "sub_new";
        final var customerId = "cus_123";

        final var account = new AccountEntity();
        account.setId(accountId);
        account.setStripeCustomerId(customerId);
        account.setStripeSubscriptionId(oldSubId);
        account.setPlan(Plan.PRO);

        when(accountRepository.findById(accountId)).thenReturn(Optional.of(account));
        when(stripeEventRepository.existsById(anyString())).thenReturn(false);

        final var session = mock(Session.class);
        when(session.getId()).thenReturn("cs_123");
        when(session.getCustomer()).thenReturn(customerId);
        when(session.getSubscription()).thenReturn(newSubId);
        when(session.getMetadata()).thenReturn(java.util.Map.of(
            "accountId", accountId.toString(),
            "plan", "TEAM",
            "extraTunnels", "5",
            "oldSubscriptionId", oldSubId
        ));

        final var event = mock(Event.class);
        when(event.getId()).thenReturn("evt_789");
        when(event.getType()).thenReturn("checkout.session.completed");

        final var deserializer = mock(EventDataObjectDeserializer.class);
        when(deserializer.getObject()).thenReturn(Optional.of(session));
        when(event.getDataObjectDeserializer()).thenReturn(deserializer);

        when(stripeWebhookService.constructEvent(anyString(), anyString(), any())).thenReturn(event);

        mockMvc.perform(post("/api/webhooks/stripe")
                .header("Stripe-Signature", "sig")
                .content("{}")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk());

        verify(stripeService).cancelSubscription("sub_old");
        verify(accountRepository).save(account);
        assert account.getStripeSubscriptionId().equals(newSubId);
        assert account.getPlan() == Plan.TEAM;
        assert account.getExtraTunnels() == 5;
    }

    @Test
    void handleSubscriptionDeleted_forOldSubscription_shouldNotCancelAccount() throws Exception {
        final var customerId = "cus_123";
        final var currentSubId = "sub_current";
        final var oldSubId = "sub_old";

        final var account = new AccountEntity();
        account.setId(UUID.randomUUID());
        account.setStripeCustomerId(customerId);
        account.setStripeSubscriptionId(currentSubId);
        account.setPlan(Plan.TEAM);
        account.setSubscriptionStatus("active");

        when(accountRepository.findByStripeCustomerId(customerId)).thenReturn(Optional.of(account));
        when(stripeEventRepository.existsById(anyString())).thenReturn(false);

        final var subscription = new Subscription();
        subscription.setId(oldSubId);
        subscription.setCustomer(customerId);
        subscription.setStatus("canceled");

        final var event = mock(Event.class);
        when(event.getId()).thenReturn("evt_old_deleted");
        when(event.getType()).thenReturn("customer.subscription.deleted");

        final var deserializer = mock(EventDataObjectDeserializer.class);
        when(deserializer.getObject()).thenReturn(Optional.of(subscription));
        when(event.getDataObjectDeserializer()).thenReturn(deserializer);

        when(stripeWebhookService.constructEvent(anyString(), anyString(), any())).thenReturn(event);

        mockMvc.perform(post("/api/webhooks/stripe")
                .header("Stripe-Signature", "sig")
                .content("{}")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk());

        // The account should still have the current subscription ID and active status
        assert account.getStripeSubscriptionId().equals(currentSubId);
        assert account.getSubscriptionStatus().equals("active");
    }
}
