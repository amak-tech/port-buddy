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
import DocsPage from '../DocsPage'

const LEAD = t("A tunnel URL is public as soon as it exists. Protect one with a passcode and every visitor has to enter it before they reach your local service.")

export default function PrivateTunnels() {
  return (
    <DocsPage path="/docs/private-tunnels" lead={LEAD}>
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Protect a single tunnel")}</h2>
        <p className="text-muted mb-6">
          {t("Pass a passcode when you start the tunnel. It applies to that tunnel only and is discarded when the tunnel closes, which makes it a good fit for a one-off demo link.")}
        </p>
        <CodeBlock code="portbuddy --passcode my-secret 3000" />
        <p className="text-muted mt-4">
          {t("The short form is") + " "}<code className="text-brand">-pc</code>
          {t(". Passcodes apply to") + " "}
          <Link to="/docs/http-tunnels" className="text-brand hover:underline">{t("HTTP tunnels")}</Link>
          {t(" only \u2014") + " "}
          <Link to="/docs/tcp-tunnels" className="text-brand hover:underline">TCP</Link>
          {t(' and ')}
          <Link to="/docs/udp-tunnels" className="text-brand hover:underline">UDP</Link>
          {" " + t("tunnels carry no HTTP layer to challenge the visitor on.")}
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Protect a domain")}</h2>
        <p className="text-muted mb-6">
          {t("A passcode set on a domain persists across restarts and applies to every tunnel served from it. Set one in the") + " "}
          <Link to="/app/domains" className="text-brand hover:underline">{t("Domains")}</Link>
          {" " + t("section of the dashboard, and remove it there when the tunnel should go public. Domain passcodes must be at least four characters long.")}
        </p>
        <p className="text-muted">
          {t("Domain passcodes work with your own") + " "}
          <Link to="/docs/custom-domains" className="text-brand hover:underline">{t("custom domains")}</Link>
          {t(" as well as generated subdomains.")}
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("What visitors see")}</h2>
        <p className="text-muted mb-6">{t("A request to a protected tunnel is redirected to a passcode page naming the domain being opened. Once the visitor enters the correct passcode they are forwarded to the tunnel, and a cookie keeps them signed in to that tunnel for 12 hours.")}</p>
        <p className="text-muted mb-4">{t("Scripts and API clients can skip the page by sending the passcode themselves, either as a query parameter or as a request header:")}</p>
        <CodeBlock code={`curl "https://otter-4821.portbuddy.dev/?passcode=my-secret"
curl -H "X-API-Key: my-secret" https://otter-4821.portbuddy.dev/`} />
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("What a passcode is and is not")}</h2>
        <p className="text-muted mb-4">
          {t("A passcode is one shared secret for everyone who has the link. It keeps a demo, a staging build or a webhook endpoint from being opened by whoever finds the URL — it is not per-user authentication, and it does not replace your application’s own login.")}
        </p>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li>{t("Changing the passcode ends existing sessions: the cookie is checked against the current passcode on every request, so everyone is challenged again.")}</li>
          <li>{t("Removing it takes effect immediately, and the tunnel is public again from the next request.")}</li>
          <li>{t("A tunnel-level passcode disappears with the tunnel; a domain-level one outlives it, which is the safer default for anything long-lived.")}</li>
        </ul>
      </section>
    </DocsPage>
  )
}
