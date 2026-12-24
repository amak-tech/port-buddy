import { useState } from 'react'
import { ArrowDownTrayIcon, ClipboardDocumentIcon, CommandLineIcon } from '@heroicons/react/24/outline'
import Link from '../components/SiteLink'
import CodeBlock from '../components/CodeBlock'
import { OFFERS, FREE_TIER_LINE } from '../config/plans'
import { t } from '../i18n'
import JsonLd from '../lib/seo/JsonLd'
import { breadcrumbListSchema } from '../lib/seo/schemas'
import { track } from '../lib/analytics'

declare const __AGENT_INSTRUCTIONS__: string

const targets = [
  ['HTTP', 'portbuddy 3000 --json', t("Share a local web app, WebSocket server or webhook receiver over HTTPS.")],
  ['TCP', 'portbuddy tcp 25565 --json', t("Forward a TCP service such as Minecraft Java. Requires Developer or Team.")],
  ['UDP', 'portbuddy udp 19132 --json', t("Forward UDP datagrams for a game server such as Minecraft Bedrock.")]
]

const errors = [
  ['AUTH_REQUIRED / AUTH_INVALID', t("Create a token or replace the revoked one. Check for an outdated environment variable.")],
  ['DOMAIN_REQUIRED', t("Choose a subdomain from availableDomains with the user, then pass it with --domain.")],
  ['NO_AVAILABLE_DOMAINS / DOMAIN_IN_USE / DOMAIN_NOT_FOUND', t("Check Domains for a free subdomain. An active or pending tunnel can hold it.")],
  ['PORT_RESERVATION_NOT_FOUND / PORT_RESERVATION_IN_USE / INVALID_PORT_RESERVATION', t("Check Ports and the requested --port-reservation name, port or host:port. Keep the requested public address unless the user agrees to change it.")],
  ['NO_AVAILABLE_PORTS / PORT_BIND_FAILED', t("No free public port could be allocated. Check unused reservations or try later.")],
  ['TUNNEL_LIMIT_REACHED', t("Check active tunnels. Stop only your own session if you no longer need it.")],
  ['TCP_UPGRADE_REQUIRED', t("Ask the account administrator about TCP access. Never upgrade automatically.")],
  ['CONNECT_TIMEOUT / HTTP 502', t("Check WebSocket access, then verify the local port and the upstream HTTP or HTTPS scheme.")]
]

export default function Agents() {
  const [copy, setCopy] = useState<'idle' | 'done' | 'manual'>('idle')
  async function copyInstructions() {
    try {
      await navigator.clipboard.writeText(__AGENT_INSTRUCTIONS__)
      setCopy('done')
      track('agent_copy', { item: 'instructions' })
    } catch {
      setCopy('manual')
    }
  }

  return (
    <article className="container max-w-6xl py-12 md:py-20 text-body [overflow-wrap:anywhere]">
      <JsonLd data={breadcrumbListSchema([{ name: t("Home"), path: '/' }, { name: t("AI agents"), path: '/agents' }])} />
      <header className="grid items-center lg:grid-cols-2 gap-10 lg:gap-14">
        <div>
          <div className="inline-flex items-center gap-2 text-sm text-brand font-semibold">
            <CommandLineIcon className="w-5 h-5" />Port Buddy CLI
          </div>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">{t("Localhost tunnels for AI agents")}</h1>
          <p className="mt-5 text-lg leading-relaxed">{t("Give Codex, Claude Code or Cursor a public HTTPS link to your local app. Test a webhook or share a preview without deploying.")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={copyInstructions}>
              <ClipboardDocumentIcon className="w-5 h-5" />{copy === 'done' ? t("Copied to clipboard") : t("Copy agent instructions")}
            </button>
            <a className="btn" href="#skill"><ArrowDownTrayIcon className="w-5 h-5" />{t("Install skill")}</a>
          </div>
          {copy === 'manual' && <a className="block mt-3 underline" role="status" href="/agents.md">{t("Open Markdown to copy manually")}</a>}
          <Link className="inline-block text-brand font-medium mt-5 hover:underline" to="/app/tokens">{t("Get an API token →")}</Link>
        </div>
        <figure className="min-w-0 overflow-hidden rounded-2xl bg-slate-950 text-slate-200 shadow-xl">
          <figcaption className="flex items-center gap-2 border-b border-white/10 px-6 py-4 text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />{t("Example session")}
          </figcaption>
          <blockquote className="p-6 text-lg text-white">{t("“Give me a public HTTPS link to the app on port 3000.”")}</blockquote>
          <div className="px-6 pb-6 font-mono text-sm space-y-3">
            <p><span className="text-indigo-300">$</span> portbuddy 3000 --json</p>
            <p className="text-slate-400">http://localhost:3000</p>
            <p className="text-emerald-300">↳ https://otter-4821.portbuddy.dev</p>
          </div>
        </figure>
      </header>

      <div className="max-w-3xl mx-auto mt-16 space-y-12 leading-7">
        <section id="skill" className="scroll-mt-28 space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("1. Set up the agent")}</h2>
          <p>{t("Paste the instructions into a local agent with terminal access, or install the reusable skill with Node.js. Choose your agent in the installer.")}</p>
          <CodeBlock code="npx skills add portbuddy.dev" onCopy={() => track('agent_copy', { item: 'skill' })} />
          <p><Link className="text-brand hover:underline" to="/install">{t("Install the CLI on macOS, Linux, Windows or Docker")}</Link>{". " + t("Run it where your app is reachable. A cloud agent sees its own localhost. Check that portbuddy --help lists --json.")}</p>
        </section>

        <section id="token" className="scroll-mt-28 space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("2. Connect your account")}</h2>
          <p>{FREE_TIER_LINE + " "}<Link to="/register" className="text-brand hover:underline">{t("Create an account")}</Link>{" " + t("or sign in. In Access Tokens, label a token for this device and click Generate. Copy it once and store it privately.")}</p>
          <p>{t("Inject PORTBUDDY_API_TOKEN through your secret manager, or pipe the token to portbuddy init --stdin in your own terminal. The variable overrides the saved token. Keep secrets out of chat and source control.")}</p>
          <details className="space-y-3">
            <summary className="cursor-pointer text-brand">{t("Save a token locally with hidden input")}</summary>
            <p>macOS / Linux · Bash</p>
            <CodeBlock code={`bash -c 'read -rsp "API token: " token && portbuddy init --stdin <<<"$token"'`} />
            <p>Windows · PowerShell 7.1+</p>
            <CodeBlock code='Read-Host "API token" -MaskInput | portbuddy init --stdin' />
          </details>
          <CodeBlock code={'portbuddy auth status --json\nportbuddy account --json'} />
          <div className="flex flex-wrap gap-5 text-brand"><Link to="/app/tokens">{t("Access Tokens") + " →"}</Link><Link to="/docs/authentication">{t("Authentication") + " →"}</Link></div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("3. Open one tunnel")}</h2>
          <p>{t("Check the local service first. Anyone with the endpoint can reach the entire service. Protect sensitive routes and verify webhook signatures.") + " "}<Link className="text-brand hover:underline" to="/docs/private-tunnels">{t("Protect an HTTP demo with a passcode →")}</Link></p>
          {targets.map(([protocol, command, summary]) => <div key={protocol} className="space-y-2">
            <p><strong className="text-ink mr-2">{protocol}</strong>{summary}</p>
            <CodeBlock code={command} />
          </div>)}
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("4. Verify the URL and manage the session")}</h2>
          <p>{t("Keep the process alive in a background terminal. Read one JSON object per line. Wait for ready and use publicUrl. Verify a safe application route before sharing it.")}</p>
          <pre className="bg-canvas rounded-xl border border-line p-4 text-sm overflow-x-auto">{JSON.stringify({
            event: 'ready', protocol: 'http', tunnelId: '4bf76f70-3565-4185-8a08-97529bf547c1',
            localUrl: 'http://localhost:3000', publicUrl: 'https://otter-4821.portbuddy.dev'
          }, null, 2)}</pre>
          <p>{t("After reconnecting, wait for a new ready event. The address may change. In another terminal, list local JSON sessions and stop only the intended tunnel by its tunnelId.")}</p>
          <CodeBlock code={'portbuddy list --json\nportbuddy stop <tunnelId> --json'} />
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("Plans and limits")}</h2>
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">{t("Plans and limits")}</caption>
            <thead><tr>{[t("Pricing"), t("USD / month"), t("Concurrent tunnels"), t("Protocols")].map(col => <th className="pb-3 pr-2" key={col} scope="col">{col}</th>)}</tr></thead>
            <tbody>{OFFERS.map(offer => <tr key={offer.id} className="border-t border-line"><th scope="row" className="py-3 pr-2">{offer.name}</th>
              <td>{"$" + offer.priceMonthly}</td><td>{offer.tunnels}</td><td>{offer.features[0]}</td></tr>)}</tbody>
          </table>
          <Link className="text-brand hover:underline" to="/pricing">{t("Compare plans →")}</Link>
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">{t("Troubleshooting")}</h2>
          <p>{t("Read code and hint on each error. Open actionUrl for help. Retry only after checking for a pending tunnel and only if retryable is true.")}</p>
          <dl>{errors.map(([code, fix]) => <div key={code} className="mb-4"><dt className="font-mono text-sm font-medium text-ink break-words">{code}</dt><dd>{fix}</dd></div>)}</dl>
          <nav className="flex flex-wrap gap-4 border-t border-line pt-5 text-brand">
            <Link to="/app/domains">{t("Domains")}</Link>
            <Link to="/app/ports">{t("Ports")}</Link>
            <Link to="/docs/cli-reference">{t("CLI Reference")}</Link>
            <a href="/agents.md">agents.md</a><a href="/skills/portbuddy-tunnel/SKILL.md">SKILL.md</a>
            <a href="/llms.txt">llms.txt</a><a href="/llms-full.txt">llms-full.txt</a>
          </nav>
        </section>
      </div>
    </article>
  )
}
