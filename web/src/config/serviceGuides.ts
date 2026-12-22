import { t } from '../i18n'

export const SERVICE_GROUPS = [
  { id: 'development', label: t("Code hosting") },
  { id: 'automation', label: t("Automation") },
  { id: 'crm', label: t("CRM and scheduling") },
  { id: 'messaging', label: t("Bots and messaging") },
  { id: 'commerce', label: t("Stores and payments") },
  { id: 'selfHosted', label: t("Self-hosted services") },
] as const

type ServiceGroup = typeof SERVICE_GROUPS[number]['id']

export type ServiceGuide = {
  slug: string
  path: string
  group: ServiceGroup
  label: string
  title: string
  description: string
}

const guides: Omit<ServiceGuide, 'path'>[] = [
  {
    slug: 'github-webhook', group: 'development', label: "GitHub",
    title: t("Test a GitHub webhook on localhost"),
    description: t("Deliver a repository ping and a push to a local endpoint, check the signature and replay a delivery from GitHub.")
  },
  {
    slug: 'gitlab-webhook', group: 'development', label: "GitLab",
    title: t("Test a GitLab project webhook on localhost"),
    description: t("Send a merge request event from GitLab to a local listener, verify the correct token type and inspect the delivery in Recent events.")
  },
  {
    slug: 'bitbucket-webhook', group: 'development', label: "Bitbucket Cloud",
    title: t("Receive Bitbucket Cloud push webhooks locally"),
    description: t("Forward a Bitbucket Cloud push to localhost, inspect the repo:push payload and distinguish a new branch from a deleted one.")
  },
  {
    slug: 'n8n-webhook', group: 'automation', label: "n8n",
    title: t("Test a local n8n webhook without exposing the editor"),
    description: t("Send a POST to a local n8n workflow through a single Caddy route. Learn when to use the test URL and how to switch to production.")
  },
  {
    slug: 'notion-webhook', group: 'automation', label: "Notion",
    title: t("Verify a Notion webhook on localhost"),
    description: t("Receive the Notion verification token, confirm the subscription and test a page.content_updated event with a private test page.")
  },
  {
    slug: 'trello-webhook', group: 'automation', label: "Trello",
    title: t("Create a Trello webhook for a local board listener"),
    description: t("Pass Trello’s HEAD check, register a board callback and catch a card moving between lists without polling the API.")
  },
  {
    slug: 'bitrix24-webhook', group: 'crm', label: t("Bitrix24"),
    title: t("Test a Bitrix24 outgoing webhook on localhost"),
    description: t("Catch ONCRMDEALUPDATE in your local app, check the Bitrix24 application token and identify the deal that changed.")
  },
  {
    slug: 'amocrm-webhook', group: 'crm', label: "amoCRM",
    title: t("Receive amoCRM deal status webhooks locally"),
    description: t("Capture an amoCRM pipeline move in a local handler. Parse nested form data and compare old_status_id with status_id.")
  },
  {
    slug: 'calendly-webhook', group: 'crm', label: "Calendly",
    title: t("Test signed Calendly webhooks on localhost"),
    description: t("Use Calendly’s endpoint tester to deliver an invitee.created event to your local booking integration without scheduling a meeting.")
  },
  {
    slug: 'discord-interactions', group: 'messaging', label: "Discord",
    title: t("Set a Discord Interactions Endpoint URL on localhost"),
    description: t("Verify Discord’s signed PING, return a PONG and test a slash command against a local HTTP endpoint through Port Buddy.")
  },
  {
    slug: 'slack-events', group: 'messaging', label: "Slack",
    title: t("Verify a Slack Events API Request URL on localhost"),
    description: t("Respond to Slack’s URL verification challenge and receive an app_mention event in a local bot without polling.")
  },
  {
    slug: 'whatsapp-webhook', group: 'messaging', label: "WhatsApp Cloud API",
    title: t("Test WhatsApp Cloud API webhooks on localhost"),
    description: t("Handle Meta’s GET challenge, validate signed POST deliveries and distinguish messages from WhatsApp delivery status updates.")
  },
  {
    slug: 'twilio-sms', group: 'messaging', label: "Twilio SMS",
    title: t("Receive a Twilio SMS webhook on localhost"),
    description: t("Forward an incoming Twilio SMS to a local handler, validate the public URL and return empty TwiML without sending a reply.")
  },
  {
    slug: 'zoom-webhook', group: 'messaging', label: "Zoom",
    title: t("Pass Zoom webhook URL validation on localhost"),
    description: t("Answer endpoint.url_validation, verify signed Zoom events and catch a meeting.started notification on your computer.")
  },
  {
    slug: 'vk-callback-api', group: 'messaging', label: "VK Callback API",
    title: t("Connect VK Callback API to a local bot"),
    description: t("Confirm a VK community server, check the secret and receive a message_new event while developing a bot locally.")
  },
  {
    slug: 'shopify-webhook', group: 'commerce', label: "Shopify",
    title: t("Send a Shopify test webhook to localhost"),
    description: t("Use Shopify’s Send test action to check a product update, validate the original request body and diagnose local HMAC failures.")
  },
  {
    slug: 'paypal-webhook', group: 'commerce', label: "PayPal",
    title: t("Test a local PayPal webhook with the simulator"),
    description: t("Send a mock PayPal capture event to localhost over HTTPS and understand why it never appears in the app’s event history.")
  },
  {
    slug: 'yookassa-webhook', group: 'commerce', label: t("YooKassa"),
    title: t("Test YooKassa HTTP notifications on localhost"),
    description: t("Receive payment.succeeded from a YooKassa test shop, check the payment through the API and handle duplicate notifications.")
  },
  {
    slug: 'home-assistant', group: 'selfHosted', label: "Home Assistant",
    title: t("Test Home Assistant remote access without port forwarding"),
    description: t("Try the Home Assistant dashboard over HTTPS from a phone. Check proxy settings and live updates on an isolated test instance.")
  },
  {
    slug: 'jellyfin', group: 'selfHosted', label: "Jellyfin",
    title: t("Check Jellyfin remote access without port forwarding"),
    description: t("Open Jellyfin from outside your home network and check the server URL, user permissions and a small library request over HTTPS.")
  },
]

export const SERVICE_GUIDES: readonly ServiceGuide[] = guides.map(guide => ({
  ...guide, path: '/docs/guides/' + guide.slug
}))

export function serviceGuide(path: string) {
  return SERVICE_GUIDES.find(guide => guide.path === path)
}
