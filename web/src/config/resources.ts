import { TCP_MIN_PRICE } from './plans'

// Shared by React, Vite's head templates, prerendering and the sitemap.
export const resources = {
  ngrok: {
    path: '/ngrok-alternative', label: 'ngrok alternative',
    title: 'Free ngrok Alternative with Custom Domains | Port Buddy',
    heading: 'An open-source ngrok alternative for your own domain',
    description: 'Compare the free plans, transfer limits and TCP options. Move a local web app or webhook from ngrok to Port Buddy and keep a stable HTTPS endpoint.'
  },
  pricing: {
    path: '/pricing', label: 'Pricing',
    title: `Port Buddy Pricing | Free HTTP and UDP, TCP from $${TCP_MIN_PRICE}`,
    heading: 'Port Buddy pricing',
    description: 'Compare Free, Developer and Team. See how many tunnels you can run, what enables TCP and how much extra capacity costs with unmetered transfer.'
  },
  domain: {
    path: '/use-cases/custom-domain', label: 'Your own domain',
    title: 'Use a Custom Domain for Localhost Free | Port Buddy',
    heading: 'Give localhost a URL on your own domain',
    description: 'Share a local app at a hostname you own. Connect a CNAME, verify automatic HTTPS and keep the same address when you restart your tunnel.'
  },
  webhooks: {
    path: '/use-cases/webhook-testing', label: 'Test webhooks locally',
    title: 'Test Webhooks on Localhost over HTTPS | Port Buddy',
    heading: 'Test a webhook on localhost',
    description: 'Run a small local webhook receiver, send a test POST through a free HTTPS tunnel and diagnose delivery failures before connecting a provider.'
  },
  stripe: {
    path: '/use-cases/stripe-webhooks', label: 'Stripe webhooks',
    title: 'Test Stripe Webhooks Locally with Node.js | Port Buddy',
    heading: 'Receive Stripe test events on localhost',
    description: 'Register a sandbox webhook in Stripe Workbench, verify the raw request with the Stripe Node SDK and debug delivery through a stable HTTPS URL.'
  },
  telegram: {
    path: '/use-cases/telegram-webhooks', label: 'Telegram bot webhooks',
    title: 'Set Up a Telegram Bot Webhook on Localhost | Port Buddy',
    heading: 'Connect a Telegram bot to localhost',
    description: 'Run a local bot receiver over HTTPS, register setWebhook, check the Telegram secret header, inspect delivery errors and return to polling.'
  },
  mobile: {
    path: '/use-cases/mobile-testing', label: 'Test on a phone',
    title: 'Access Localhost from a Phone over HTTPS | Port Buddy',
    heading: 'Test your local app on a real phone',
    description: 'Open a desktop development server on iPhone or Android over Wi-Fi or cellular. Protect the preview and fix broken API calls and host checks.'
  },
  cloudflare: {
    path: '/compare/cloudflare-tunnel', label: 'Cloudflare Tunnel',
    title: 'Port Buddy vs Cloudflare Tunnel | Quick and Named Tunnels',
    heading: 'Port Buddy or Cloudflare Tunnel?',
    description: 'Choose between a temporary Quick Tunnel, a managed Cloudflare Tunnel and Port Buddy for a local preview, recurring webhook or raw TCP connection.'
  },
  playit: {
    path: '/compare/playit-gg', label: 'playit.gg',
    title: 'Port Buddy vs playit.gg for Game Servers | TCP and UDP',
    heading: 'Choose a tunnel for your game server',
    description: 'Compare playit.gg and Port Buddy for Minecraft Java, Bedrock and Hytale behind NAT. Match the protocol, check the price and test a player connection.'
  },
  hosting: {
    path: '/self-hosting', label: 'Self-hosting',
    title: 'Self-Host Port Buddy | Deployment and CLI Configuration',
    heading: 'Run Port Buddy on your own infrastructure',
    description: 'Plan a self-hosted Port Buddy deployment with PostgreSQL, Java and Docker. Check DNS, configure the CLI server address and verify the first tunnel.'
  }
} as const

export type ResourceId = keyof typeof resources
export const resourceIds = Object.keys(resources) as ResourceId[]
export const useCases: ResourceId[] = ['webhooks', 'stripe', 'telegram', 'domain', 'mobile']
export const comparisons: ResourceId[] = ['ngrok', 'cloudflare', 'playit']
