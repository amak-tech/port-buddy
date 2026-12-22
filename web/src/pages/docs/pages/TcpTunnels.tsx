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
import Link from '../../../components/SiteLink'
import CodeBlock from '../../../components/CodeBlock'
import { SERVICE_GUIDES, TCP_GROUPS } from '../../../config/serviceGuides'
import DocsPage from '../DocsPage'
import {
  BANDWIDTH_POLICY,
  TCP_ENTITLEMENT_DETAIL,
  TCP_LONG
} from '../../../config/plans'

const LEAD = t("TCP mode exposes any TCP-based service. {0}", TCP_LONG)

export default function TcpTunnels() {
  return (
    <DocsPage path="/docs/tcp-tunnels" lead={LEAD}>
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Usage")}</h2>
        <p className="text-muted mb-4">
          {t("For a first connection use a dedicated SSH server with key-only access and administrator logins disabled. Run the CLI there. The public port accepts traffic from the internet. TCP tunnels add no TLS or access control to the service.")}
        </p>
        <CodeBlock code="portbuddy tcp 22" />
        <p className="text-muted my-4">
          {t("On your laptop, replace the example hostname and port with the pair from the CLI. Use your SSH username and verify the server fingerprint before connecting.")}
        </p>
        <CodeBlock code="ssh -p 43452 demo@tcp.example.net" />
      </section>

      <section id="tcp-guides" className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("What do you want to connect to?")}</h2>
        {TCP_GROUPS.map(group => (
          <div key={group.id} className="mb-6">
            <h3 className="font-semibold text-ink mb-3">{group.label}</h3>
            <div className="flex flex-wrap gap-2">
              {SERVICE_GUIDES.filter(guide => guide.group === group.id).map(guide => (
                <Link key={guide.slug} to={guide.path} title={guide.title}
                  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-brand hover:border-brand hover:bg-canvas">
                  {guide.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("What it costs")}</h2>
        <p className="text-muted mb-4">{TCP_ENTITLEMENT_DETAIL}</p>
        <p className="text-muted mb-4">{BANDWIDTH_POLICY}</p>
        <Link to="/ngrok-alternative" className="text-brand hover:underline">{t("Compare TCP addresses with ngrok →")}</Link>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Keeping the same address")}</h2>
        <p className="text-muted mb-4">
          {t("The public port comes from a reservation, taken from the range 40000–60000. You do not have to create one first: the first TCP tunnel for a local port allocates a reservation and later tunnels for that same local host and port reuse it, so the address you hand out generally survives a restart.")}
        </p>
        <p className="text-muted mb-4">
          {t("Manage them on the") + " "}
          <Link to="/app/ports" className="text-brand hover:underline">{t("Ports")}</Link>
          {t(" page, where a reservation can also be given a name. To pin a tunnel to a specific one, pass the name, the port, or the full host and port:")}
        </p>
        <CodeBlock code={`portbuddy tcp 22 -pr staging-ssh
portbuddy tcp 22 -pr 43452
portbuddy tcp 22 -pr tcp.example.net:43452`} />
        <p className="text-muted mt-4">
          {t("A reservation already in use by a running tunnel is refused rather than shared, so two services never end up behind one address.")}
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Going further")}</h2>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li>
            {t("Keep a database or SSH tunnel up across reboots by installing it as a") + " "}
            <Link to="/docs/run-as-a-service" className="text-brand hover:underline">{t("background service")}</Link>.
          </li>
          <li>
            {t("Hosting a game server on TCP? The") + " "}
            <Link to="/docs/guides/minecraft-server" className="text-brand hover:underline">{t("Minecraft guide")}</Link>
            {" " + t("walks through it end to end.")}
          </li>
          <li>
            {t("For web services, an") + " "}
            <Link to="/docs/http-tunnels" className="text-brand hover:underline">{t("HTTP tunnel")}</Link>
            {t(" is the better fit: it terminates SSL, gives you a hostname rather than a port, and can be") + " "}
            <Link to="/docs/private-tunnels" className="text-brand hover:underline">{t("passcode-protected")}</Link>.
          </li>
        </ul>
      </section>
    </DocsPage>
  )
}
