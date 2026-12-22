-- UTC signup cohorts. Includes CLI and OAuth signups. Use cohorts after V36 for HTTP success.
-- Day 7 is the eighth UTC calendar day, measured by a new connected tunnel.
WITH activation AS (
    SELECT u.id, (u.created_at AT TIME ZONE 'UTC')::date AS signup_day,
           min(t.created_at) AS first_tunnel_created,
           min(t.created_at) FILTER (WHERE t.last_heartbeat_at IS NOT NULL) AS first_connected_tunnel,
           min(t.first_http_success_at) AS first_request_received,
           bool_or(t.last_heartbeat_at IS NOT NULL AND
               (t.created_at AT TIME ZONE 'UTC')::date = (u.created_at AT TIME ZONE 'UTC')::date + 7) AS returned
    FROM users u
    LEFT JOIN tunnels t ON t.user_id = u.id
    GROUP BY u.id
)
SELECT signup_day, count(*) AS sign_up,
       count(first_tunnel_created) AS first_tunnel_created,
       count(first_connected_tunnel) AS connected,
       count(first_request_received) AS first_http_success,
       CASE WHEN signup_day + 7 < (now() AT TIME ZONE 'UTC')::date
           THEN count(*) FILTER (WHERE returned) END AS tunnel_returned_d7
FROM activation
GROUP BY signup_day
ORDER BY signup_day DESC;

-- Count the first processed subscription checkout per account, excluding replacements.
WITH first_checkout AS (
    SELECT payload::jsonb #>> '{data,object,metadata,accountId}' AS account_id,
           min(processed_at) AS started
    FROM stripe_events
    WHERE type = 'checkout.session.completed' AND status = 'PROCESSED'
      AND payload::jsonb #>> '{data,object,subscription}' IS NOT NULL
    GROUP BY 1
)
SELECT (started AT TIME ZONE 'UTC')::date AS day, count(*) AS subscription_started
FROM first_checkout
WHERE account_id IS NOT NULL
GROUP BY 1 ORDER BY 1 DESC;
