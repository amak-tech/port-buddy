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

import { t } from '../../../i18n'
import { Link } from 'react-router-dom'
import CodeBlock from '../../../components/CodeBlock'
import DocsPage from '../DocsPage'

const LEAD = t("Every argument the portbuddy binary accepts, with the modes each option applies to.")

type Option = {
  flags: string
  argument?: string
  applies: string
  description: string
}

/** Mirrors `portbuddy --help`; keep in step with the CLI's argument parsing. */
const OPTIONS: readonly Option[] = [
  {
    flags: '-d, --domain',
    argument: '<domain>',
    applies: 'HTTP',
    description: t("Use a subdomain your account already owns, given as a label (my-app) or in full (my-app.portbuddy.dev), instead of letting the server choose.")
  },
  {
    flags: '-pr, --port-reservation',
    argument: '<reservation>',
    applies: 'TCP, UDP',
    description: t("Pin the public address to one of your port reservations, named by its name, its port, or its full host:port.")
  },
  {
    flags: '-pc, --passcode',
    argument: '<passcode>',
    applies: 'HTTP',
    description: t("Protect the tunnel with a passcode for as long as it is open.")
  },
  {
    flags: '-n, --no-request-log',
    applies: t("All"),
    description: t("Disable the live request log in the terminal.")
  },
  {
    flags: '--json',
    applies: t("All"),
    description: t("Use --json for non-interactive JSON Lines. Check credentials and capacity before starting a tunnel. List and stop manage local JSON sessions only.")
  },
  {
    flags: '-v, --verbose',
    applies: t("All"),
    description: t("Verbose logging, useful when a tunnel will not connect.")
  },
  {
    flags: '-h, --help',
    applies: t("All"),
    description: t("Print the usage message and exit.")
  },
  {
    flags: '-V, --version',
    applies: t("All"),
    description: t("Print the CLI version and exit.")
  }
]

export default function CliReference() {
  return (
    <DocsPage path="/docs/cli-reference" lead={LEAD}>
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Synopsis")}</h2>
        <CodeBlock code="portbuddy [options] [mode] [host:][port]" />
        <p className="text-muted mt-4">
          {t("Options may appear before or after the positional arguments. Long options also accept an equals sign, as in") + " "}<code className="text-brand">--domain=my-app</code>.
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Modes")}</h2>
        <p className="text-muted mb-6">
          {t("The mode is optional and defaults to") + " "}<code className="text-brand">http</code>
          {t(", so") + " "}<code className="text-brand">portbuddy 3000</code>
          {t(' and ')}<code className="text-brand">portbuddy http 3000</code>
          {" " + t("are the same command.")}
        </p>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li>
            <code className="text-brand">http</code>
            {" " + t("— a public HTTPS URL for a local web app. See") + " "}
            <Link to="/docs/http-tunnels" className="text-brand hover:underline">{t("HTTP tunnels")}</Link>.
          </li>
          <li>
            <code className="text-brand">tcp</code>
            {" " + t("— a public host and port for a raw TCP service. See") + " "}
            <Link to="/docs/tcp-tunnels" className="text-brand hover:underline">{t("TCP tunnels")}</Link>.
          </li>
          <li>
            <code className="text-brand">udp</code>
            {" " + t("— the same, for UDP. See") + " "}
            <Link to="/docs/udp-tunnels" className="text-brand hover:underline">{t("UDP tunnels")}</Link>.
          </li>
        </ul>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Target")}</h2>
        <p className="text-muted mb-6">{t("The target says what to expose. A bare port is the common case; the host defaults to")}<code className="text-brand"> localhost</code>{" " + t("and the scheme to")}<code className="text-brand"> http</code>.
        </p>
        <CodeBlock code={`portbuddy 3000                    # ${t('localhost:3000 over http')}
portbuddy 192.168.1.10:8080       # ${t('another machine on your network')}
portbuddy https://localhost:8443  # ${t('local server that already speaks TLS')}`} />
        <p className="text-muted mt-4">{t("Only") + " "}<code className="text-brand">http</code>{" " + t("and") + " "}<code className="text-brand">https</code>{t(" schemes are accepted, and the port must be in the range 1\u201365535.")}</p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Options")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <caption className="sr-only">{t("Port Buddy CLI options, the modes they apply to, and what they do")}</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-3 pr-4 font-semibold text-ink">{t("Option")}</th>
                <th scope="col" className="py-3 pr-4 font-semibold text-ink">{t("Modes")}</th>
                <th scope="col" className="py-3 font-semibold text-ink">{t("Description")}</th>
              </tr>
            </thead>
            <tbody>
              {OPTIONS.map((option) => (
                <tr key={option.flags} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-mono text-brand font-normal whitespace-nowrap">
                    {option.argument ? `${option.flags} ${option.argument}` : option.flags}
                  </th>
                  <td className="py-3 pr-4 text-muted whitespace-nowrap">{option.applies}</td>
                  <td className="py-3 text-muted">{option.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-muted mt-4">
          {t("An option that does not apply to the mode you chose is ignored:") + " "}
          <code className="text-brand">--domain</code>
          {t(' and ')}<code className="text-brand">--passcode</code>
          {" " + t("are only sent for HTTP tunnels, and") + " "}
          <code className="text-brand">--port-reservation</code>
          {" " + t("only for TCP and UDP.")}
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Commands")}</h2>
        <p className="text-muted mb-4">
          {t("Use init to save a token locally. For secret storage see") + " "}
          <Link to="/docs/authentication" className="text-brand hover:underline">{t("authentication")}</Link>.
        </p>
        <CodeBlock code={'portbuddy init <apiToken>\nportbuddy init --stdin'} />
        <p className="text-muted my-4">{t("Use --json for non-interactive JSON Lines. Check credentials and capacity before starting a tunnel. List and stop manage local JSON sessions only.") + " "}<Link to="/agents" className="text-brand">{t("AI agents")}</Link></p>
        <CodeBlock code={'portbuddy auth status --json\nportbuddy account --json\nportbuddy 3000 --json\nportbuddy list --json\nportbuddy stop <tunnelId> --json'} />
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Exit codes")}</h2>
        <p className="text-muted mb-4">{t("The terminal shows a reason, a hint and a link. With --json, use code to identify the error and hint for the next step. HTTP failures include httpStatus.")}</p>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li><code className="text-brand">0</code>{" " + t("— the command completed, or the tunnel was closed normally.")}</li>
          <li><code className="text-brand">1</code>{" " + t("— the tunnel could not be established: authentication, quota or network failure.")}</li>
          <li><code className="text-brand">2</code>{" " + t("— the arguments were invalid. Check the hint and run portbuddy --help.")}</li>
        </ul>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Examples")}</h2>
        <CodeBlock code={`portbuddy init YOUR_API_TOKEN            # ${t('once per machine')}
portbuddy 3000                           # ${t('expose a local web app')}
portbuddy --domain=my-app 8080           # ${t('use a subdomain you own')}
portbuddy -pc my-secret 3000             # ${t('require a passcode')}
portbuddy tcp 5432                       # ${t('expose PostgreSQL')}
portbuddy tcp 5432 -pr staging-db        # ${t('pin a reserved public port')}
portbuddy udp 19132                      # ${t('expose a game server')}`} />
      </section>
    </DocsPage>
  )
}
