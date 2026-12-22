-- Written once per tunnel, outside the request path. Never store the HTTP payload.
ALTER TABLE tunnels ADD COLUMN first_http_success_at TIMESTAMPTZ;
