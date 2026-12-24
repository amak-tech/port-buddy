import { t } from '../../i18n'
import type { Article } from './ResourcePage'

const receiver = `const express = require('express')
const app = express()
app.post('/hooks/demo', express.json({ limit: '64kb' }), (req, res) => {
  console.log('Demo event:', req.body?.type)
  res.sendStatus(204)
})
app.listen(3000, '127.0.0.1')`

const stripe = `const express = require('express')
const Stripe = require('stripe')
const secret = process.env.STRIPE_WEBHOOK_SECRET
if (!secret) throw Error('Missing STRIPE_WEBHOOK_SECRET')
const app = express()
app.post('/hooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  let event
  try {
    event = Stripe.webhooks.constructEvent(
      req.body, req.get('stripe-signature'), secret
    )
  } catch {
    return res.sendStatus(400)
  }
  console.log(event.id, event.type)
  res.sendStatus(200)
})
app.listen(3000, '127.0.0.1')`

const telegram = `const express = require('express')
const secret = process.env.TELEGRAM_WEBHOOK_SECRET
if (!secret) throw Error('Missing TELEGRAM_WEBHOOK_SECRET')
const app = express()
app.post('/hooks/telegram', express.json(), (req, res) => {
  if (req.get('X-Telegram-Bot-Api-Secret-Token') !== secret) {
    return res.sendStatus(403)
  }
  console.log('Received update', req.body.update_id)
  res.sendStatus(200)
})
app.listen(3000, '127.0.0.1')`

export const webhookContent = {
  webhooks: {
    intro: t("A webhook provider needs a URL it can reach from outside your network. Test the route locally, send the same request over a free HTTPS tunnel, then connect the provider. This sequence helps you identify which part of the delivery failed."),
    sections: [
      {
        title: t("1. Make a small receiver"),
        text: t("Create an empty directory, run npm init -y and npm install express with a current Node.js release, then save this as demo.cjs. Start it with node demo.cjs. This example accepts unsigned test data and only prints the event type. Use a separate sandbox project and keep real secrets out of the payload."),
        code: receiver
      },
      {
        title: t("2. Check the local route"),
        text: t("Open a second terminal and send a JSON request. These commands use a POSIX shell. The server should log Demo event: ping, and curl should show HTTP status 204. An empty response body is expected."),
        code: `curl -i http://127.0.0.1:3000/hooks/demo \\
  -H 'Content-Type: application/json' -d '{"type":"ping"}'`,
        after: t("If the connection fails, check the listening port and process. A 404 usually means the route or method differs. Opening the URL in a browser sends a GET, while this handler expects a POST.")
      },
      {
        title: t("3. Repeat through the tunnel"),
        text: t("Run portbuddy 3000 alongside the receiver. Follow the sign-in prompt and keep the CLI running. Replace the sample origin below with the HTTPS address from your terminal. Keep the path exactly as it was in the local test."),
        code: `curl -i https://demo.portbuddy.dev/hooks/demo \\
  -H 'Content-Type: application/json' -d '{"type":"ping"}'`,
        after: t("Check the local log for a second ping. A gateway error after a successful local test can mean the tunnel points to a different port or network namespace. A redirect to a passcode page prevents automated providers from reaching the handler.")
      },
      {
        title: t("4. Connect a real provider"),
        text: t("Stop the unsigned receiver. Use a provider-specific handler that verifies each request before processing it. Register the full HTTPS URL, send a sandbox event and match its ID against the local log. Save a stable subdomain for repeated tests and remove the test destination when finished.")
      }
    ],
    related: [[t("Verify a Stripe signature"), '/use-cases/stripe-webhooks'], [t("Receive Telegram updates"), '/use-cases/telegram-webhooks']]
  },
  stripe: {
    intro: t("Use a Stripe sandbox to exercise the same HTTPS delivery path as a deployed webhook. This Node.js example verifies the signature before logging an event ID. It never creates a charge or changes an order."),
    sections: [
      {
        title: t("1. Register a sandbox destination"),
        text: t("Install Port Buddy and run portbuddy 3000. In the Stripe sandbox, open Webhooks in Workbench and create a webhook destination for your account. Choose a snapshot event such as payment_intent.succeeded. Append /hooks/stripe to your public HTTPS address and enter the full URL as the endpoint."),
        after: t("Reveal the signing secret for this particular destination and load it into STRIPE_WEBHOOK_SECRET in the shell where Node will run. Keep it out of source control. A signing secret printed by stripe listen belongs to that CLI forwarding session.")
      },
      {
        title: t("2. Verify the original request bytes"),
        text: t("In a clean Node.js directory, run npm init -y and npm install express stripe. Save the code below as stripe-hook.cjs and run node stripe-hook.cjs. Mount this route before any global JSON parser. Even small changes to whitespace can invalidate a signature."),
        code: stripe,
        after: t("Send an unsigned request first. A 400 confirms that the handler rejects it. Use your sandbox destination to test the signed path.")
      },
      {
        title: t("3. Confirm a signed test event"),
        text: t("Send a test event from Stripe or generate the selected event in the sandbox. Open the delivery attempt and compare its event ID with the terminal output. A 200 confirms that this handler accepted the signature. A 404 points to a path mismatch. For a 400, check the destination secret, raw body and system clock.")
      },
      {
        title: t("4. Test retries before adding business logic"),
        text: t("Resend the same event from the dashboard. The sample logs it again. Before fulfilling orders, deduplicate by event ID in persistent storage and acknowledge promptly after you have durably queued the work. Disable the sandbox destination before closing the tunnel to avoid unnecessary retries.")
      }
    ],
    sources: [[t("Stripe webhook delivery and signatures"), 'https://docs.stripe.com/webhooks']],
    related: [[t("Keep your URL stable"), '/docs/http-tunnels'], [t("Connect a custom hostname"), '/use-cases/custom-domain']]
  },
  telegram: {
    intro: t("Receive Telegram updates in a local Node.js process through a free HTTPS tunnel. Use a separate test bot. Setting a webhook replaces its previous destination and prevents getUpdates polling until you remove the webhook."),
    sections: [
      {
        title: t("1. Prepare the test bot"),
        text: t("Stop any polling worker for this bot. Store the BotFather token in BOT_TOKEN and choose a separate random TELEGRAM_WEBHOOK_SECRET using letters, digits, underscores or hyphens. Telegram accepts 1 to 256 characters. Use a long, unpredictable value. Load the same secret in the receiver and registration shells."),
        after: t("Run portbuddy 3000 in its own terminal. Save the printed HTTPS origin as PUBLIC_URL without a trailing slash. Keep bot credentials out of the URL you share with teammates.")
      },
      {
        title: t("2. Start the local handler"),
        text: t("Run npm init -y and npm install express in an empty directory. Save this example as telegram.cjs and run node telegram.cjs. The handler logs only update IDs. It acknowledges messages without sending replies."),
        code: telegram
      },
      {
        title: t("3. Register the full HTTPS path"),
        text: t("Run this in a POSIX shell with all three variables set. Telegram should return ok set to true. Send the bot a direct message and check the receiver terminal for a new update ID."),
        code: `curl -fsS "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" \\
  --data-urlencode "url=$PUBLIC_URL/hooks/telegram" \\
  --data-urlencode "secret_token=$TELEGRAM_WEBHOOK_SECRET"`
      },
      {
        title: t("4. Inspect delivery and return to polling"),
        text: t("Use getWebhookInfo to check the registered URL, pending_update_count and last_error_message. For a 403, check that the header secret matches. For a 404, check the path. An interactive passcode prompt will also interrupt delivery."),
        code: 'curl -fsS "https://api.telegram.org/bot$BOT_TOKEN/getWebhookInfo"',
        after: t("When the test ends, remove the webhook before restarting your polling worker. If the bot previously used a different webhook, restore its original settings instead.")
      },
      {
        title: t("Remove the test destination"),
        text: t("This command leaves pending updates in the queue. Confirm that getWebhookInfo now returns an empty URL before stopping the tunnel."),
        code: 'curl -fsS -X POST "https://api.telegram.org/bot$BOT_TOKEN/deleteWebhook"'
      }
    ],
    sources: [['Telegram Bot API', 'https://core.telegram.org/bots/api#setwebhook']],
    related: [[t("HTTP tunnel setup"), '/docs/http-tunnels'], [t("Run the CLI as a service"), '/docs/run-as-a-service']]
  }
} satisfies Record<string, Article>
