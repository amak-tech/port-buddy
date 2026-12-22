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
 *
 */

/**
 * The single source of truth for plan names, prices, tunnel counts and feature availability.
 *
 * Every surface that mentions a plan reads from here — the homepage hero, the pricing cards, the
 * comparison table, the FAQ, /install, /docs and the JSON-LD offers. Structured data is generated
 * from the same values as the visible copy so the two cannot drift apart.
 */

import { t } from '../i18n'
export const PRICE_CURRENCY = 'USD'
export const PRICE_CURRENCY_SYMBOL = '$'

/** Price of one additional concurrent tunnel, per month. */
export const EXTRA_TUNNEL_PRICE = 1

/**
 * Extra tunnels are bought and released in blocks of this size. The server rejects any change that
 * is not a multiple of it (`app.subscriptions.tunnels.increment`, enforced in `UsersController`),
 * on both plans — so this is the real minimum purchase, not a discount pack.
 */
export const EXTRA_TUNNEL_BLOCK = 5

/**
 * Number of *purchased extra* tunnels that unlocks TCP on the free plan
 * (`app.subscriptions.tcp-min-extra-tunnels`, checked in `TunnelService.isTcpEnabled`).
 *
 * This counts extras only — the tunnel included with the plan does not count toward it. Saying
 * "5 tunnels" is wrong and has cost us conversions: someone who tops up to 5 *total* still gets
 * refused. Always describe this as extra tunnels, or state the total via {@link TCP_TOTAL_TUNNELS}.
 */
export const TCP_MIN_EXTRA_TUNNELS = 5

export type PlanId = 'pro' | 'team'

export type Plan = {
  id: PlanId
  /** Plan name as shown to users. */
  name: string
  /** Monthly price in {@link PRICE_CURRENCY}. */
  priceMonthly: number
  /** Concurrent tunnels included at no extra cost. */
  freeTunnels: number
  /** Description shown in the billing dashboard. */
  tagline: string
  /** Everything the plan includes, in display order. */
  features: readonly string[]
}

export function priceLabel(plan: Pick<Plan, 'priceMonthly'>): string {
  return `${PRICE_CURRENCY_SYMBOL}${plan.priceMonthly}`
}

export const EXTRA_TUNNEL_PRICE_LABEL = t("{0}{1}/mo", PRICE_CURRENCY_SYMBOL, EXTRA_TUNNEL_PRICE)

export const EXTRA_TUNNEL_NOTE = t("{0} for each additional concurrent tunnel, bought in blocks of {1}.", EXTRA_TUNNEL_PRICE_LABEL, EXTRA_TUNNEL_BLOCK)

/** Monthly plan prices. Mirrored by the Stripe prices behind `STRIPE_PRICE_PRO` / `STRIPE_PRICE_TEAM`. */
const PRO_PRICE = 0
const TEAM_PRICE = 10

function money(amount: number): string {
  return `${PRICE_CURRENCY_SYMBOL}${amount}`
}

// --- TCP entitlement ---------------------------------------------------------------------------
//
// There are exactly two ways to get a TCP tunnel, and the cheapest of the two is the number every
// surface must quote. Both are computed here rather than written down, so a price or threshold
// change in one place cannot leave a stale figure somewhere else on the site.

/** Cost of the cheapest TCP-capable configuration on the free plan: the plan plus one block. */
const PRO_TCP_PRICE = PRO_PRICE + TCP_MIN_EXTRA_TUNNELS * EXTRA_TUNNEL_PRICE

/** Total concurrent tunnels that entry-level TCP configuration ends up with (1 included + 5 extra). */
export const TCP_TOTAL_TUNNELS = 1 + TCP_MIN_EXTRA_TUNNELS

/** The one number every TCP surface quotes: the cheapest monthly cost of a TCP tunnel. */
export const TCP_MIN_PRICE = Math.min(PRO_TCP_PRICE, TEAM_PRICE)

export const TCP_MIN_PRICE_LABEL = t("{0}/month", money(TCP_MIN_PRICE))

/** Feature grid, comparison table, pricing card — anywhere a full sentence does not fit. */
export const TCP_SHORT = t("TCP tunnels from {0}", TCP_MIN_PRICE_LABEL)

/** Protocols people actually come looking for. Kept concrete: these are the search terms. */
export const TCP_USE_CASES = t("Postgres, MySQL, Redis, SSH, RDP and Minecraft Java")

/** FAQ and /docs/tcp-tunnels. Two sentences: what it costs, what it unlocks, what stays free. */
export const TCP_LONG = t("TCP tunnels start at {0} — {1} extra tunnels at {2}/month each on the free plan, or included with Team at {3}/month — and they carry anything that speaks TCP: {4}. HTTP and UDP tunnels are free and need no credit card.", TCP_MIN_PRICE_LABEL, TCP_MIN_EXTRA_TUNNELS, money(EXTRA_TUNNEL_PRICE), money(TEAM_PRICE), TCP_USE_CASES)

/** The precise rule, for people who want to know exactly what they are buying. */
export const TCP_ENTITLEMENT_DETAIL = t("TCP switches on once your account holds {0} extra tunnels — {1} concurrent tunnels in total, since the free plan already includes one — or as soon as you are on Team. Extra tunnels are sold in blocks of {2} at {3}/month each, so {4}/month is the smallest TCP purchase on the free plan.", TCP_MIN_EXTRA_TUNNELS, TCP_TOTAL_TUNNELS, EXTRA_TUNNEL_BLOCK, money(EXTRA_TUNNEL_PRICE), money(PRO_TCP_PRICE))

/** Free-tier clarity. Prominent on the homepage, because it is the first question people have. */
export const FREE_TIER_LINE = t("HTTP and UDP tunnels are free. No credit card.")

/**
 * Transfer policy. There is no metering anywhere in the stack — no byte accounting, no usage
 * columns, no rate limiter in `server`, `net-proxy` or `gateway` — so this is a statement of fact
 * about the implementation, not a marketing promise. If metering is ever added, change it here.
 */
export const BANDWIDTH_POLICY = t("Transfer is unmetered on every plan: no bandwidth caps, no overage charges.")

/** Short form of {@link BANDWIDTH_POLICY} for the comparison table. */
export const BANDWIDTH_SHORT = t("Unmetered")

const PRO: Plan = {
  id: 'pro',
  name: 'Pro',
  priceMonthly: PRO_PRICE,
  freeTunnels: 1,
  tagline: t("Perfect for hobbyists and individual developers working on side projects."),
  features: [
    t("1 free HTTP or UDP tunnel, no credit card"),
    t("Unlimited custom domains"),
    t("Static subdomains"),
    t("{0} transfer", BANDWIDTH_SHORT),
    TCP_SHORT,
    t("{0} per extra tunnel, in blocks of {1}", EXTRA_TUNNEL_PRICE_LABEL, EXTRA_TUNNEL_BLOCK)
  ]
}

const TEAM: Plan = {
  id: 'team',
  name: 'Team',
  priceMonthly: TEAM_PRICE,
  freeTunnels: 10,
  tagline: t("For growing teams that need more resources and collaboration features."),
  features: [
    t("10 concurrent tunnels"),
    t("TCP tunnels included"),
    t("{0} transfer", BANDWIDTH_SHORT),
    t("Team member management"),
    t("Priority email support"),
    t("{0} per extra tunnel, in blocks of {1}", EXTRA_TUNNEL_PRICE_LABEL, EXTRA_TUNNEL_BLOCK)
  ]
}

export const PLANS: Record<PlanId, Plan> = { pro: PRO, team: TEAM }

/** Plans in display order: cheapest first, which is also the order of the pricing cards. */
export const PLAN_LIST: readonly Plan[] = [PRO, TEAM]

// Public packages mirror existing billing operations. Developer is Pro plus one block.
export const OFFERS = [
  {
    id: 'free', name: 'Free', priceMonthly: PRO.priceMonthly, tunnels: PRO.freeTunnels,
    tagline: t("Test webhooks and share local apps."),
    features: [t("HTTP or UDP"), t("Custom domains and automatic HTTPS"), t("No credit card required")],
    action: t("Start for free"), to: '/install'
  },
  {
    id: 'developer', name: 'Developer', priceMonthly: PRO_TCP_PRICE, tunnels: TCP_TOTAL_TUNNELS,
    tagline: t("Connect databases, SSH and game servers."),
    features: [t("HTTP, UDP and TCP"), t("Reserved TCP and UDP ports"), t("Pro with {0} extra tunnels", TCP_MIN_EXTRA_TUNNELS)],
    action: t("Enable TCP"), to: '/register?from=' + encodeURIComponent('/app/billing?offer=developer')
  },
  {
    id: 'team', name: TEAM.name, priceMonthly: TEAM.priceMonthly, tunnels: TEAM.freeTunnels,
    tagline: t("Manage tunnels with your teammates."),
    features: [t("HTTP, UDP and TCP"), t("Team member management"), t("Priority email support")],
    action: t("Start Team"), to: '/register?from=' + encodeURIComponent('/app/billing?offer=team')
  }
] as const

export type Offer = typeof OFFERS[number]

export function billingOffer(id: string | null) {
  return OFFERS.find(offer => offer.id !== 'free' && offer.id === id)
}

export const PLAN_COMPARISON = [
  { feature: t("Concurrent tunnels"), values: OFFERS.map(offer => String(offer.tunnels)) },
  { feature: t("HTTP and UDP"), values: [t("Yes"), t("Yes"), t("Yes")] },
  { feature: 'TCP', values: [t("No"), t("Yes"), t("Yes")] },
  { feature: t("Custom domains"), values: [t("Yes"), t("Yes"), t("Yes")] },
  { feature: t("Static subdomains"), values: [t("Yes"), t("Yes"), t("Yes")] },
  { feature: t("Passcode for HTTP"), values: [t("Yes"), t("Yes"), t("Yes")] },
  { feature: 'WebSockets', values: [t("Yes"), t("Yes"), t("Yes")] },
  { feature: t("Team members"), values: [t("No"), t("No"), t("Yes")] },
  { feature: t("Support"), values: [t("Community"), t("Community"), t("Priority")] }
]
