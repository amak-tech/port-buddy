# Acquisition checks

Deploy the web build before or alongside the gateway. Account routes need the new
`spa.html` file. Server migration V36 adds a nullable timestamp. The CLI and Stripe
product IDs are unchanged.

## Browser events

The production tag runs on portbuddy.dev. Check GA4 Realtime after deployment.
Use the event parameters below as event-scoped dimensions for reports.

| Event | Parameter | Meaning |
| --- | --- | --- |
| install_page_view | platform | Suggested OS when the install page opens |
| install_command_copy | platform | Clipboard write succeeded for the installer |
| cli_download_click | platform | User followed the GitHub releases link |
| select_example | example | User chose a terminal example |
| select_plan | offer | User clicked a pricing card action |
| sign_up | method | Email registration succeeded on the web |
| checkout_started | offer | A checkout URL was issued for Team or extra tunnels |

A release click does not confirm a download. The public package Developer corresponds
to Pro with five extra tunnels. A checkout redirect does not confirm payment.

## Server reports

Run `acquisition.sql` with a read-only PostgreSQL connection. Each cohort includes all
registration methods. A created tunnel can still be pending. A connected tunnel has
a heartbeat timestamp. The first matched HTTP response with status 200–399 counts
as HTTP success. This timestamp is recorded asynchronously on a best-effort basis
starting with V36. Raw TCP, UDP and WebSocket traffic do not generate HTTP successes.
D7 counts users who created a new connected tunnel seven calendar days after signup.
An uninterrupted long-running tunnel does not count as a return.

The separate Stripe report counts the earliest processed subscription checkout per
account in retained events. It does not measure revenue or renewals. Search the server
log for `event=tcp_upgrade_required` to count denied TCP attempts, including retries.
These are server decisions, not confirmed views of the upgrade prompt. Browser events
and server counts have no shared user identifier.

## Local checks

Build the web module with `npm run build` and run `npm run seo:check`. Start a local
gateway with SPA fallback enabled, the development proxy disabled, and static locations
pointing at the built dist directory. From web, run
`node scripts/acquisition-check.mjs http://127.0.0.1:19454` with the appropriate local port.
The browser check mocks the account and OAuth callback, blocks external requests and
fails on unexpected API calls, including payment requests.
