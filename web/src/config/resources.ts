import { t } from '../i18n'
import { TCP_MIN_PRICE } from './plans'

// Shared by React, Vite's head templates, prerendering and the sitemap.
export const resources = {
  ngrok: {
    path: '/ngrok-alternative', label: t("ngrok alternative"),
    title: t("Free ngrok Alternative with Custom Domains | Port Buddy"),
    heading: t("An open-source ngrok alternative for your own domain"),
    description: t("Compare the free plans, transfer limits and TCP options. Move a local web app or webhook from ngrok to Port Buddy and keep a stable HTTPS endpoint.")
  },
  pricing: {
    path: '/pricing', label: t("Pricing"),
    title: t("Port Buddy Pricing | Free HTTP and UDP, TCP from ${0}", TCP_MIN_PRICE),
    heading: t("Port Buddy pricing"),
    description: t("Compare Free, Developer and Team. See how many tunnels you can run, what enables TCP and how much extra capacity costs with unmetered transfer.")
  },
  domain: {
    path: '/use-cases/custom-domain', label: t("Your own domain"),
    title: t("Use a Custom Domain for Localhost Free | Port Buddy"),
    heading: t("Give localhost a URL on your own domain"),
    description: t("Share a local app at a hostname you own. Connect a CNAME, verify automatic HTTPS and keep the same address when you restart your tunnel.")
  },
  webhooks: {
    path: '/use-cases/webhook-testing', label: t("Test webhooks locally"),
    title: t("Test Webhooks on Localhost over HTTPS | Port Buddy"),
    heading: t("Test a webhook on localhost"),
    description: t("Run a small local webhook receiver, send a test POST through a free HTTPS tunnel and diagnose delivery failures before connecting a provider.")
  },
  stripe: {
    path: '/use-cases/stripe-webhooks', label: t("Stripe webhooks"),
    title: t("Test Stripe Webhooks Locally with Node.js | Port Buddy"),
    heading: t("Receive Stripe test events on localhost"),
    description: t("Register a sandbox webhook in Stripe Workbench, verify the raw request with the Stripe Node SDK and debug delivery through a stable HTTPS URL.")
  },
  telegram: {
    path: '/use-cases/telegram-webhooks', label: t("Telegram bot webhooks"),
    title: t("Set Up a Telegram Bot Webhook on Localhost | Port Buddy"),
    heading: t("Connect a Telegram bot to localhost"),
    description: t("Run a local bot receiver over HTTPS, register setWebhook, check the Telegram secret header, inspect delivery errors and return to polling.")
  },
  mobile: {
    path: '/use-cases/mobile-testing', label: t("Test on a phone"),
    title: t("Access Localhost from a Phone over HTTPS | Port Buddy"),
    heading: t("Test your local app on a real phone"),
    description: t("Open a desktop development server on iPhone or Android over Wi-Fi or cellular. Protect the preview and fix broken API calls and host checks.")
  },
  cloudflare: {
    path: '/compare/cloudflare-tunnel', label: 'Cloudflare Tunnel',
    title: t("Port Buddy vs Cloudflare Tunnel | Quick and Named Tunnels"),
    heading: t("Port Buddy or Cloudflare Tunnel?"),
    description: t("Choose between a temporary Quick Tunnel, a managed Cloudflare Tunnel and Port Buddy for a local preview, recurring webhook or raw TCP connection.")
  },
  playit: {
    path: '/compare/playit-gg', label: 'playit.gg',
    title: t("Port Buddy vs playit.gg for Game Servers | TCP and UDP"),
    heading: t("Choose a tunnel for your game server"),
    description: t("Compare playit.gg and Port Buddy for Minecraft Java, Bedrock and Hytale behind NAT. Match the protocol, check the price and test a player connection.")
  },
  hosting: {
    path: '/self-hosting', label: t("Self-hosting"),
    title: t("Self-Host Port Buddy | Deployment and CLI Configuration"),
    heading: t("Run Port Buddy on your own infrastructure"),
    description: t("Plan a self-hosted Port Buddy deployment with PostgreSQL, Java and Docker. Check DNS, configure the CLI server address and verify the first tunnel.")
  }
} as const

export type ResourceId = keyof typeof resources
export const resourceIds = Object.keys(resources) as ResourceId[]
export const useCases: ResourceId[] = ['webhooks', 'stripe', 'telegram', 'domain', 'mobile']
export const comparisons: ResourceId[] = ['ngrok', 'cloudflare', 'playit']
