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

package tech.amak.portbuddy.server.mail;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Currency;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tech.amak.portbuddy.server.config.AppProperties;

/**
 * Deliver committed invoice attempts outside the webhook. Claim rows atomically
 * so another instance can take over after a crash without holding locks over SMTP.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentAlertService {

    private final JdbcClient jdbc;
    private final EmailService email;
    private final AppProperties properties;

    /**
     * Recheck the system role at delivery time. Never replay historical invoices.
     */
    @Async
    @Scheduled(fixedDelay = 30000, initialDelay = 10000)
    public void deliverPending() {
        final var rows = jdbc.sql("""
            WITH due AS (
                SELECT event_id, user_id FROM admin_payment_alerts
                WHERE sent_at IS NULL AND attempts < 5 AND next_attempt_at <= now()
                ORDER BY next_attempt_at LIMIT 5 FOR UPDATE SKIP LOCKED
            ), claimed AS (
                UPDATE admin_payment_alerts q
                SET attempts = attempts + 1, next_attempt_at = now() + interval '5 minutes'
                FROM due WHERE q.event_id = due.event_id AND q.user_id = due.user_id
                RETURNING q.event_id, q.user_id, q.attempts
            )
            SELECT c.event_id, c.user_id, c.attempts, a.email, p.invoice_id, p.amount, p.currency,
                   p.created_at, p.succeeded, p.attempt, p.customer_id
            FROM claimed c JOIN payment_admins a ON a.id = c.user_id
            JOIN admin_payments p ON p.event_id = c.event_id
            """).query(Alert.class).list();
        rows.forEach(this::deliver);
    }

    private void deliver(final Alert alert) {
        try {
            final var title = alert.succeeded() ? "Оплата прошла" : "Оплата не прошла";
            final var amount = formatAmount(alert.amount(), alert.currency());
            final var subject = "Port Buddy · " + title + " · " + amount;
            final var url = properties.gateway().url() + "/app/admin/payments";
            email.sendNow(alert.email(), subject, "email/admin-payment", Map.of(
                "subject", subject,
                "title", title,
                "amount", amount,
                "invoice", alert.invoiceId(),
                "attempt", alert.attempt() == null ? "—" : alert.attempt(),
                "customer", alert.customerId() == null ? "—" : alert.customerId(),
                "date", alert.createdAt().format(DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm XXX")),
                "webAppUrl", url,
                "paymentUrl", url + "?q=" + alert.invoiceId()
            ));
            jdbc.sql("""
                UPDATE admin_payment_alerts SET sent_at = now()
                WHERE event_id = :event AND user_id = :recipient
                """).param("event", alert.eventId()).param("recipient", alert.userId()).update();
        } catch (final Exception ex) {
            log.warn("Payment alert failed for event {} (try {}/5): {}",
                alert.eventId(), alert.attempts(), ex.getClass().getSimpleName());
        }
    }

    static String formatAmount(final long amount, final String currency) {
        final int scale = switch (currency) {
            case "ISK", "UGX" -> 2;
            default -> Currency.getInstance(currency).getDefaultFractionDigits();
        };
        return BigDecimal.valueOf(amount, scale).toPlainString() + " " + currency;
    }

    private record Alert(String eventId, UUID userId, int attempts, String email,
                         String invoiceId, long amount, String currency, OffsetDateTime createdAt,
                         boolean succeeded, Integer attempt, String customerId) {
    }
}
