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

const LEAD = t("With a Pro or Team plan, you can use your own domain name for your tunnels. We handle the SSL certificate issuance and renewal for you automatically.")

export default function CustomDomains() {
  return (
    <DocsPage path="/docs/custom-domains" lead={LEAD}>
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Setting one up")}</h2>
        <p className="text-muted mb-6">
          {t("A custom domain is an alias for one of your Port Buddy subdomains, so the subdomain comes first and your domain is pointed at it.")}
        </p>
        <ol className="space-y-4 text-muted list-decimal list-inside mb-6">
          <li>
            {t("Open the") + " "}
            <Link to="/app/domains" className="text-brand hover:underline">{t("Domains")}</Link>
            {" " + t("page and note the subdomain you want to use, for example") + " "}
            <code className="text-brand">otter-4821.portbuddy.dev</code>.
          </li>
          <li>
            {t("Use its Custom Domain action to bind the hostname you own, for example") + " "}
            <code className="text-brand">app.mycompany.com</code>.
          </li>
          <li>{t("At your DNS provider, create a CNAME record from your hostname to that subdomain.")}</li>
          <li>{t("Come back and choose") + " "}<strong className="text-ink">{t("Verify CNAME & Issue SSL")}</strong>.</li>
        </ol>
        <CodeBlock code={`${t('Type    Name              Value')}
CNAME   app               otter-4821.portbuddy.dev`} />
        <p className="text-muted mt-4">
          {t("Most providers ask for just the label (")}<code className="text-brand">app</code>
          {t(") rather than the full hostname, and append your zone for you.")}
        </p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Verification and SSL")}</h2>
        <p className="text-muted mb-4">{t("Verification resolves your hostname's CNAME and compares it with the subdomain you bound. If they do not match, the error names both sides, which usually points straight at a typo or a record created in the wrong zone.")}</p>
        <p className="text-muted mb-4">{t("DNS changes are not instant. If verification fails right after you add the record, wait for your provider's TTL to pass and try again — you can check what the world currently sees with:")}</p>
        <CodeBlock code="dig +short CNAME app.mycompany.com" />
        <p className="text-muted mt-4">{t("Once the record checks out, a certificate is requested for your domain and renewed for you from then on. The dashboard shows the domain as verified while the certificate is being provisioned, then as active once it is in place.")}</p>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Things worth knowing")}</h2>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li>{t("A CNAME cannot live at the apex of a zone, so use a subdomain such as")}<code className="text-brand"> app.mycompany.com</code>{" " + t("rather than")}<code className="text-brand"> mycompany.com</code>{t(" itself.")}</li>
          <li>{t("If your DNS provider proxies traffic (an orange cloud, for instance), turn that off for this record — verification looks for a CNAME and a proxy replaces it with its own addresses.")}</li>
          <li>{t("Binding a different hostname clears the verification and the certificate for the old one, so create the new CNAME and verify again.")}</li>
          <li>{t("Custom domains apply to") + " "}<Link to="/docs/http-tunnels" className="text-brand hover:underline">{t("HTTP tunnels")}</Link>{t("; TCP and UDP tunnels are reached by host and port instead.")}</li>
        </ul>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-ink mb-6">{t("Related")}</h2>
        <ul className="list-disc list-inside text-muted space-y-2">
          <li>
            {t("A domain can also carry a passcode, so every visitor is challenged before the tunnel is reachable — see") + " "}
            <Link to="/docs/private-tunnels" className="text-brand hover:underline">{t("private tunnels")}</Link>.
          </li>
          <li>
            {t("To request a fixed portbuddy.dev subdomain instead of your own domain, use the") + " "}
            <code className="text-brand">--domain</code>
            {" " + t("option from the") + " "}
            <Link to="/docs/cli-reference" className="text-brand hover:underline">{t("CLI reference")}</Link>.
          </li>
        </ul>
      </section>
    </DocsPage>
  )
}
