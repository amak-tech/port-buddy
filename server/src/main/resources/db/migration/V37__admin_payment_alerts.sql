-- Only actual, live invoice attempts. Stripe also reports invoice.paid for a
-- successful invoice. Counting that or checkout completion would double count.
CREATE VIEW admin_payments AS
WITH invoices AS (
    SELECT id AS event_id, created_at, type = 'invoice.payment_succeeded' AS succeeded,
           payload::jsonb -> 'data' -> 'object' AS invoice
    FROM stripe_events
    WHERE type IN ('invoice.payment_succeeded', 'invoice.payment_failed')
      AND status = 'PROCESSED' AND payload::jsonb ->> 'livemode' = 'true'
), attempts AS (
    SELECT event_id, created_at, succeeded, invoice ->> 'id' AS invoice_id,
           invoice ->> 'customer' AS customer_id, upper(invoice ->> 'currency') AS currency,
           (invoice ->> 'attempt_count')::integer AS attempt,
           (CASE WHEN succeeded THEN invoice ->> 'amount_paid' ELSE invoice ->> 'amount_due' END)::bigint AS amount
    FROM invoices
)
SELECT * FROM attempts WHERE amount > 0 AND invoice_id IS NOT NULL AND currency IS NOT NULL;

CREATE VIEW payment_admins AS
SELECT DISTINCT u.id, u.email
FROM users u JOIN user_accounts ua ON ua.user_id = u.id
JOIN accounts a ON a.id = ua.account_id
WHERE 'ADMIN' = ANY(ua.roles) AND NOT a.blocked AND trim(u.email) <> '';

-- Created in the webhook transaction. No backfill of past emails.
CREATE TABLE admin_payment_alerts (
    event_id VARCHAR(255) REFERENCES stripe_events (id) ON DELETE CASCADE,
    user_id UUID REFERENCES users (id) ON DELETE CASCADE,
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    sent_at TIMESTAMPTZ,
    PRIMARY KEY (event_id, user_id)
);

CREATE INDEX pending_payment_alerts ON admin_payment_alerts (next_attempt_at)
WHERE sent_at IS NULL AND attempts < 5;
