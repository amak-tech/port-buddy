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

package tech.amak.portbuddy.server.web.admin;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

/**
 * Limited invoice data only. Never return the raw webhook or payment credentials.
 */
@RestController
@RequestMapping("/api/admin/payments")
@RequiredArgsConstructor
public class AdminPaymentController {

    private final JdbcClient jdbc;

    /**
     * Latest live attempts, searchable by invoice, Stripe customer or account.
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Payment> list(@RequestParam(value = "search", defaultValue = "") final String search) {
        return jdbc.sql("""
            SELECT p.event_id, p.invoice_id, p.created_at, p.succeeded, p.amount, p.currency,
                   p.attempt, p.customer_id, a.id AS account_id, a.name AS account_name,
                   CASE WHEN delivery.failed THEN 'failed' WHEN delivery.pending THEN 'pending'
                        WHEN delivery.sent THEN 'sent' ELSE 'none' END AS notification
            FROM admin_payments p
            LEFT JOIN LATERAL (
                SELECT id, name FROM accounts WHERE stripe_customer_id = p.customer_id
                ORDER BY created_at DESC LIMIT 1
            ) a ON true
            LEFT JOIN LATERAL (
                SELECT bool_or(sent_at IS NULL AND attempts >= 5 AND next_attempt_at <= now()) AS failed,
                       bool_or(sent_at IS NULL) AS pending, bool_or(sent_at IS NOT NULL) AS sent
                FROM admin_payment_alerts WHERE event_id = p.event_id
            ) delivery ON true
            WHERE strpos(lower(concat_ws(' ', p.invoice_id, p.customer_id, a.id, a.name)), lower(:search)) > 0
            ORDER BY p.created_at DESC, p.event_id DESC LIMIT 500
            """).param("search", search.strip()).query(Payment.class).list();
    }

    public record Payment(String eventId, String invoiceId, OffsetDateTime createdAt,
                          boolean succeeded, long amount, String currency, Integer attempt,
                          String customerId, UUID accountId, String accountName, String notification) {
    }
}
