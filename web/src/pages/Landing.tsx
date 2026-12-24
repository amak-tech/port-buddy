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

import { t } from '../i18n'
import { Link } from 'react-router-dom'
import React, { useState } from 'react'
import {
  ArrowRightIcon,
  CheckIcon,
  CodeBracketIcon,
  BoltIcon,
  CloudIcon,
  CommandLineIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  LockClosedIcon,
  ServerIcon,
  ShareIcon,
  ShieldCheckIcon,
  UserIcon
} from '@heroicons/react/24/outline'
import { ResourceLinks } from './resources/ResourcePage'
import { useCases, comparisons } from '../config/resources'
import './landing.css'
import TunnelExample from '../components/TunnelExample'
import { GITHUB_URL } from '../config/site'
import PlanComparison from '../components/PlanComparison'
import JsonLd from '../lib/seo/JsonLd'
import {
  faqPageSchema,
  organizationSchema,
  softwareApplicationSchema,
  webSiteSchema,
  type FaqEntry
} from '../lib/seo/schemas'
import {
  BANDWIDTH_POLICY,
  EXTRA_TUNNEL_BLOCK,
  EXTRA_TUNNEL_PRICE,
  FREE_TIER_LINE,
  PLANS,
  PRICE_CURRENCY_SYMBOL,
  TCP_LONG,
  TCP_SHORT,
  TCP_USE_CASES,
  priceLabel
} from '../config/plans'

// --- Content (single source of truth for copy + structured data) ---

const { pro, team } = PLANS

/** Rendered as the hero paragraph and reused as the SoftwareApplication description. */
const HERO_DESCRIPTION = t("Expose your local server to the internet with one command. Share a demo, test webhooks, or run a game server with HTTP, TCP, and UDP tunnels.")

const problems: { icon: React.ReactNode, problem: string, solution: string, command: string }[] = [
  {
    icon: <BoltIcon className="w-6 h-6 text-yellow-700" />,
    problem: t("Webhooks can't reach localhost"),
    solution: t("Stripe, GitHub, Twilio and Telegram need a public HTTPS endpoint. Point them at your tunnel URL and debug the real payload on your machine — no redeploy between attempts."),
    command: 'portbuddy 3000'
  },
  {
    icon: <ShareIcon className="w-6 h-6 text-brand" />,
    problem: t("Deploying just to show someone"),
    solution: t("Skip the staging deploy for a five-minute review. Send a link to whatever is running on your machine right now and keep editing while they look."),
    command: 'portbuddy 5173'
  },
  {
    icon: <DevicePhoneMobileIcon className="w-6 h-6 text-pink-700" />,
    problem: t("It works on your laptop, not on a phone"),
    solution: t("Open the same HTTPS URL on any real device or remote browser. Valid certificates, so no self-signed warnings and no broken service workers."),
    command: 'portbuddy 8080'
  },
  {
    icon: <ServerIcon className="w-6 h-6 text-cyan-700" />,
    problem: t("Someone needs your local database or server"),
    solution: t("Raw TCP and UDP tunnels forward Postgres, Redis, SSH, RDP and game servers — no VPN, no router config, no firewall tickets. UDP is free; {0}.", TCP_SHORT),
    command: 'portbuddy tcp 5432'
  }
]

const steps: { title: string, description: string, command: string }[] = [
  {
    title: t("Install the CLI"),
    description: t("One static binary, zero dependencies. Also available for Linux, Windows and Docker."),
    command: 'brew install amak-tech/tap/portbuddy'
  },
  {
    title: t("Start a tunnel"),
    description: t("Run this alongside your app. On the first run, register in the terminal or enter an existing API token."),
    command: 'portbuddy 3000'
  },
  {
    title: t("Open your URL"),
    description: t("Copy the HTTPS address your terminal prints and open it in a browser. Yours will look like this."),
    command: 'https://demo.portbuddy.dev'
  }
]

const features = [
  {
    icon: <ShieldCheckIcon className="w-6 h-6 text-green-700" />,
    title: t("HTTPS out of the box"),
    href: '/docs/http-tunnels',
    description: t("Every HTTP tunnel is served over TLS with a valid certificate. Traffic between the edge and your machine runs inside an encrypted tunnel.")
  },
  {
    icon: <CommandLineIcon className="w-6 h-6 text-purple-700" />,
    title: t("Static subdomains"),
    href: '/docs/http-tunnels',
    description: t("Reserve a subdomain so your URL survives restarts. Webhook endpoints you register once keep working tomorrow.")
  },
  {
    icon: <GlobeAltIcon className="w-6 h-6 text-jb-blue" />,
    title: t("Custom domains"),
    href: '/docs/custom-domains',
    description: t("Point tunnel.yourcompany.com at Port Buddy. Certificates are issued and renewed automatically via Let’s Encrypt.")
  },
  {
    icon: <ServerIcon className="w-6 h-6 text-cyan-700" />,
    title: t("TCP and UDP tunnels"),
    href: '/docs/tcp-tunnels',
    description: t("Not just HTTP. {0} {1}, and they carry {2}.", FREE_TIER_LINE, TCP_SHORT, TCP_USE_CASES)
  },
  {
    icon: <BoltIcon className="w-6 h-6 text-yellow-700" />,
    title: t("WebSockets supported"),
    href: '/docs/http-tunnels',
    description: t("Long-lived connections pass through untouched, so live reload, chat and multiplayer backends behave like they do locally.")
  },
  {
    icon: <LockClosedIcon className="w-6 h-6 text-red-700" />,
    title: t("Private tunnels"),
    href: '/docs/private-tunnels',
    description: t("Protect an HTTP tunnel with a shared passcode before sending a demo link.")
  }
]

const faqs: FaqEntry[] = [
  {
    question: t("What is Port Buddy?"),
    answer: t("Port Buddy is a tunneling service for developers. You run one command against a local port and get a public URL that forwards traffic to your machine, so external services, teammates and devices can reach an app that only runs on localhost.")
  },
  {
    question: t("How is it different from ngrok?"),
    answer: t("Port Buddy focuses on a simpler workflow: static subdomains, custom domains and private tunnels are available on the free tier, which includes one tunnel and needs no credit card. It is also open source under Apache 2.0, so you can read the code or run your own instance.")
  },
  {
    question: t("Is there a free plan?"),
    answer: t("Yes. Free (Pro in the dashboard) starts at {0}/month with one free HTTP or UDP tunnel and no credit card. Extra tunnels cost {1}{2}/month each in blocks of {3}, and the {4} plan is {5}/month with {6} tunnels included plus team member management. {7}", priceLabel(pro), PRICE_CURRENCY_SYMBOL, EXTRA_TUNNEL_PRICE, EXTRA_TUNNEL_BLOCK, team.name, priceLabel(team), team.freeTunnels, BANDWIDTH_POLICY)
  },
  {
    question: t("Is my traffic secure?"),
    answer: t("HTTP tunnels are served over HTTPS with automatic certificates, and the connection between the CLI on your machine and the Port Buddy edge is encrypted. Use a passcode to restrict access to an HTTP tunnel. For raw TCP and UDP, configure authentication and encryption in the service you expose.")
  },
  {
    question: t("Can I expose a database, SSH or a game server?"),
    answer: t("Yes. Use portbuddy tcp 5432 for Postgres, or portbuddy udp 19132 for UDP services such as Minecraft Bedrock. {0}", TCP_LONG)
  },
  {
    question: t("Can I use my own domain name?"),
    answer: t("Yes. Connect a custom domain such as tunnel.yourcompany.com and Port Buddy provisions and renews the SSL certificate for it automatically.")
  },
  {
    question: t("Does the URL stay the same between restarts?"),
    answer: t("Reserve a static subdomain and your tunnel keeps the same address every time you start it, which matters when a webhook provider or a mobile build has the URL hardcoded.")
  },
  {
    question: t("Can I self-host Port Buddy?"),
    answer: t("Yes. The full stack — CLI, tunnel server, gateway and dashboard — is published on GitHub under the Apache 2.0 license, so you can run it on your own infrastructure instead of the hosted service.")
  }
]

// Structured data for the homepage. Every block is generated from the content rendered below:
// the hero paragraph, the pricing cards and the FAQ accordion.
const landingSchemas = [
  softwareApplicationSchema(HERO_DESCRIPTION),
  organizationSchema(),
  webSiteSchema(),
  faqPageSchema(faqs)
]

// --- Helper Components ---

// Tokens are individually non-breaking, separated by real space text nodes. So a long command wraps at
// its spaces but never inside a token: default wrapping splits it as "brew install amak-" / "tech/..."
// and nowrap silently truncates it, while CSS gaps between flex items would break copy-paste.
function Command({ children }: { children: string }) {
  return (
    <code className="inline-block max-w-full rounded-lg bg-canvas border border-line px-3 py-2 font-mono text-xs md:text-sm text-ink">
      <span className="text-jb-blue select-none mr-2">$</span>
      {children.split(' ').map((token, index) => (
        <React.Fragment key={index}>
          {index > 0 && ' '}
          <span className="whitespace-nowrap">{token}</span>
        </React.Fragment>
      ))}
    </code>
  )
}

function ProblemCard({ icon, problem, solution, command }: { icon: React.ReactNode, problem: string, solution: string, command: string }) {
  return (
    <div className="flex flex-col gap-4 p-8 rounded-2xl bg-white border border-line hover:border-indigo-300 transition-colors min-w-0">
      <div className="p-3 bg-canvas rounded-xl w-fit">{icon}</div>
      <h3 className="text-xl font-bold text-ink leading-snug">{problem}</h3>
      <p className="text-muted text-sm leading-relaxed flex-1">{solution}</p>
      <div><Command>{command}</Command></div>
    </div>
  )
}

function FeatureCard({ icon, title, description, href }: typeof features[number]) {
  return (
    <Link to={href} className="p-8 rounded-2xl hover:bg-canvas transition-all duration-300 group">
      <div className="mb-4 w-fit group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-ink mb-3 group-hover:text-brand transition-colors">{title}</h3>
      <p className="text-muted leading-relaxed text-sm">{description}</p>
    </Link>
  )
}

function FaqItem({ question, answer }: { question: string, answer: string }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div className="border-b border-line last:border-0">
      <h3>
        <button
          className="w-full flex items-center justify-between py-6 text-left group"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="text-lg font-medium text-ink group-hover:text-brand transition-colors">{question}</span>
          <span className={`ml-6 flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
            <ChevronDownIcon className="w-5 h-5 text-quiet group-hover:text-brand" />
          </span>
        </button>
      </h3>
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
        <p className="text-muted leading-relaxed pr-4 md:pr-12">{answer}</p>
      </div>
    </div>
  )
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  )
}

// --- Main Component ---

export default function Landing() {
  const [firstLine, prefix, highlight] = t("From localhost\nto **the world.**").split(/\n|\*\*/)

  return (
    <div className="landing flex flex-col gap-20 md:gap-28 pb-24">
      <JsonLd data={landingSchemas} />

      <TunnelExample>
        <p className="hero-kicker"><CodeBracketIcon className="w-[18px] h-[18px]" strokeWidth={2} />{t("Open-source tunneling")}</p>
        <h1 id="hero-heading">{firstLine}<br />{prefix}<span>{highlight}<svg viewBox="0 0 310 18" fill="none" aria-hidden="true" preserveAspectRatio="none">
              <path d="M4 14Q128 -3 304 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
        <p className="hero-description">{HERO_DESCRIPTION}</p>
        <div className="hero-actions">
          <Link to="/install" className="btn btn-primary">{t("Get started for free") + " "}<ArrowRightIcon className="w-5 h-5" strokeWidth={2}/></Link>
          <a href={GITHUB_URL} className="btn">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg>{t("View on GitHub")}</a>
        </div>
        <div className="hero-notes">
          <span><CheckIcon />{t("Free HTTP or UDP tunnel")}</span>
          <span><CheckIcon />{t("No credit card")}</span>
        </div>
      </TunnelExample>

      {/* Problems / Use cases */}
      <section id="use-cases" className="container scroll-mt-24" aria-labelledby="use-cases-heading">
        <div className="text-center mb-10">
          <h2 id="use-cases-heading" className="text-3xl md:text-[42px] font-bold text-ink mb-6">{t("What can you do with Port Buddy?")}</h2>
          <p className="text-muted text-lg leading-relaxed max-w-3xl mx-auto">{t("Give external services, teammates and devices a way to reach your local server.")}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {problems.map((problem) => (
            <ProblemCard key={problem.problem} {...problem} />
          ))}
        </div>

        <div className="mt-8">
          <h3 className="text-xl font-bold text-ink mb-4">{t("Try a step-by-step guide")}</h3>
          <ResourceLinks ids={useCases} />
        </div>

        {/* Keep text and links on one line: splitting them across lines (or with {' '}) creates adjacent
            text nodes that the HTML parser merges, which breaks hydration of the prerendered page. */}
        <p className="text-quiet text-sm mt-8">{t("Running a game server? Explore") + " "}<Link to="/docs/udp-tunnels" className="text-brand hover:text-brand">{t("UDP tunnels")}</Link>{" " + t("or follow the guides for a") + " "}<Link to="/docs/guides/minecraft-server" className="text-brand hover:text-brand">{t("public Minecraft server")}</Link>{" " + t("or a") + " "}<Link to="/docs/guides/hytale-server" className="text-brand hover:text-brand">{t("Hytale server")}</Link>.
        </p>
      </section>

      {/* Quickstart */}
      <section id="quickstart" className="container" aria-labelledby="quickstart-heading">
        <div className="text-center mb-10">
          <h2 id="quickstart-heading" className="text-3xl md:text-[42px] font-bold text-ink mb-6">{t("Your first public URL in three steps")}</h2>
          <p className="text-muted text-lg">{t("For a local web app running on port 3000, start with these steps on macOS.")}</p>
        </div>

        {/* min-w-0 on the cards: grid items default to min-width:auto, which would let the non-wrapping
            command widen the card past the viewport on narrow phones instead of scrolling in its pill. */}
        <ol className="grid lg:grid-cols-3 gap-6 list-none">
          {steps.map((step, index) => (
            <li key={step.title} className="p-8 rounded-2xl bg-canvas flex flex-col gap-4 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center text-sm font-bold text-white">
                {index + 1}
              </div>
              <h3 className="text-lg font-bold text-ink">{step.title}</h3>
              <p className="text-muted text-sm leading-relaxed flex-1">{step.description}</p>
              <div>{index === 2 ? <code className="break-all text-sm text-brand">{step.command}</code> : <Command>{step.command}</Command>}</div>
            </li>
          ))}
        </ol>

        <div className="text-center mt-10">
          <Link className="block text-brand text-sm font-medium mb-3" to="/agents">{t("Localhost tunnels for AI agents")}</Link>
          <Link to="/docs" className="text-brand hover:text-brand text-sm font-medium">{t("Read the Port Buddy documentation →")}</Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container" aria-labelledby="features-heading">
        <div className="text-center mb-10">
          <h2 id="features-heading" className="text-3xl md:text-[42px] font-bold text-ink mb-6">{t("What you get with every tunnel")}</h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">{t("The things you would otherwise build yourself: TLS, stable URLs, access control and support for protocols that are not HTTP.")}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="architecture" className="container" aria-labelledby="architecture-heading">
        <div className="relative bg-canvas rounded-3xl p-6 py-10 md:p-12 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-jb-blue/5 opacity-30 pointer-events-none" />

          <div className="text-center mb-10 relative z-10">
            <h2 id="architecture-heading" className="text-3xl md:text-4xl font-bold text-ink mb-4">{t("How the tunnel works")}</h2>
            <p className="text-muted max-w-2xl mx-auto">{t("The CLI opens one outbound connection to the Port Buddy edge. Incoming traffic travels back down that connection, so nothing has to be open on your network.")}</p>
          </div>

          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-4 z-10">
            <div className="flex flex-col items-center text-center w-full lg:w-[24%] group">
              <div className="w-24 h-24 rounded-3xl bg-canvas flex items-center justify-center text-body mb-6 border border-line shadow-panel group-hover:-translate-y-2 transition-transform duration-300">
                <UserIcon className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">{t("Visitor or webhook")}</h3>
              <p className="text-sm text-muted leading-relaxed">{t("Requests your public URL") + " "}<br /> <span className="text-jb-pink font-mono">*.portbuddy.dev</span>
              </p>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center flex-1">
              <div className="w-full h-0.5 bg-slate-100 relative overflow-hidden">
                <div className="absolute top-0 bottom-0 w-20 bg-gradient-to-r from-transparent via-jb-blue to-transparent animate-flow" />
              </div>
              <span className="text-[10px] text-quiet mt-4 uppercase tracking-wider font-bold">HTTPS / TCP / UDP</span>
            </div>

            <div className="flex flex-col items-center text-center w-full lg:w-[24%] p-8 rounded-3xl bg-white border border-jb-blue/30 shadow-panel relative z-20 group">
              <div className="absolute -top-3 -right-3 px-3 py-1 bg-jb-blue text-white text-[10px] font-bold rounded-full uppercase tracking-tighter shadow-panel">{t("Edge")}</div>
              <div className="w-24 h-24 rounded-3xl bg-jb-blue/10 flex items-center justify-center text-jb-blue mb-6 border border-jb-blue/20 shadow-inner group-hover:-translate-y-2 transition-transform duration-300">
                <CloudIcon className="w-12 h-12" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">{t("Port Buddy edge")}</h3>
              <p className="text-sm text-muted leading-relaxed">{t("TLS termination, access rules and routing to the right tunnel")}</p>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center flex-1">
              <div className="w-full h-1 bg-canvas relative rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-jb-blue/20 to-jb-purple/20" />
                <div className="absolute top-0 bottom-0 w-20 bg-gradient-to-r from-transparent via-white to-transparent animate-flow [animation-delay:0.5s]" />
              </div>
              <div className="flex items-center gap-1 mt-4">
                <LockClosedIcon className="w-3 h-3 text-green-700" />
                <span className="text-[10px] text-quiet uppercase tracking-wider font-bold">{t("Encrypted tunnel")}</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center w-full lg:w-[24%] p-8 rounded-3xl bg-canvas border border-line shadow-panel group">
              <div className="w-24 h-24 rounded-3xl bg-canvas flex items-center justify-center text-jb-purple mb-6 border border-line shadow-panel group-hover:-translate-y-2 transition-transform duration-300">
                <ComputerDesktopIcon className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">{t("Your machine")}</h3>
              <div className="flex flex-col gap-2 mt-2">
                <div className="px-3 py-1 bg-canvas rounded text-[10px] font-mono text-jb-purple border border-line">Port Buddy CLI</div>
                <div className="px-3 py-1 bg-canvas rounded text-[10px] font-mono text-muted border border-line">localhost:3000</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container scroll-mt-24" aria-labelledby="pricing-heading">
        <div className="text-center mb-10">
          <h2 id="pricing-heading" className="text-3xl md:text-[42px] font-bold text-ink mb-6">{t("Choose your tunnel plan")}</h2>
          <p className="text-muted text-lg">
            {t("{0} {1}. All plans include custom domains and automatic HTTPS for web apps.", FREE_TIER_LINE, TCP_SHORT)}
          </p>
          <p className="text-muted text-lg mt-3">
            {BANDWIDTH_POLICY}
          </p>
        </div>
        <PlanComparison />
        <div className="text-center mt-6">
          <Link className="text-brand hover:underline" to="/pricing">{t("See pricing examples and extra tunnel costs →")}</Link>
        </div>
        <div className="mt-12">
          <h3 className="text-xl font-bold text-ink mb-4">{t("Compare tunneling services")}</h3>
          <ResourceLinks ids={comparisons} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container max-w-3xl" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-3xl font-bold text-center text-ink mb-12">{t("Frequently asked questions")}</h2>
        <div className="space-y-2">
          {faqs.map((faq) => (
            <FaqItem key={faq.question} {...faq} />
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container" aria-labelledby="cta-heading">
        <div className="relative rounded-3xl overflow-hidden p-6 py-12 md:p-20 text-center">
          <div className="absolute inset-0 bg-indigo-50 z-0" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 id="cta-heading" className="text-3xl md:text-[42px] font-bold text-ink mb-6 tracking-tight">{t("Give your localhost a public URL")}</h2>
            <p className="text-lg md:text-xl text-body mb-10">{t("Install the CLI, run one command, and share the link. The free tier needs no credit card.")}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/install" className="btn btn-primary text-lg py-4 px-12 w-full sm:w-auto justify-center">{t("Install the CLI")}</Link>
              <Link to="/docs" className="btn panel text-lg py-4 px-12 w-full sm:w-auto justify-center hover:bg-canvas">{t("Read the docs")}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
