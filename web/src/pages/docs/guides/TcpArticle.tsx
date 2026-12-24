import { Link } from 'react-router-dom'
import type { ServiceGuide } from '../../../config/serviceGuides'
import { TCP_MIN_PRICE_LABEL } from '../../../config/plans'
import { language, t } from '../../../i18n'
import GuideArticle, { type GuideDef } from './GuideArticle'
import type { TcpContent } from './serviceContent'

export default function TcpArticle({ guide, content }: { guide: ServiceGuide, content: TcpContent }) {
  const copy = content[language]
  const article: GuideDef = {
    path: guide.path,
    title: guide.title,
    intro: copy.intro,
    prerequisites: [
      copy.prerequisite,
      t("Port Buddy CLI installed and signed in with TCP enabled (from {0}).", TCP_MIN_PRICE_LABEL),
      t("Use a dedicated account and key-based login. Disable password and administrator logins on the exposed SSH service. Verify the host key through a trusted channel before accepting it.")
    ],
    sections: [{
      name: t('Connect {0} to Port Buddy', guide.label),
      steps: [
        { ...copy.prepare, command: content.local },
        {
          name: t("Start the TCP tunnel on the server side"),
          text: content.target.includes(':')
            ? t("On the computer on the same LAN, point Port Buddy at the device’s SSH port. Anyone on the internet can reach this port while the CLI runs. Port Buddy adds no password or TLS to TCP.")
            : t("Run this command on the SSH server and leave it running. Replace 22 if SSH uses another port. The whole SSH service becomes reachable from the internet. Port Buddy adds no password or TLS to TCP."),
          command: `portbuddy tcp ${content.target}`,
          resultText: t("In the client examples replace both the sample host and port below with the pair printed by the CLI. Use your own username."),
          resultOutput: 'tcp.example.net:43452'
        },
        { ...copy.configure, command: content.client },
        { name: t("Verify the connection"), text: copy.test, command: content.check },
        { name: t("Troubleshooting"), text: copy.troubleshoot }
      ]
    }, ...(copy.alternative ? [copy.alternative] : [])]
  }

  return (
    <GuideArticle guide={article}>
      <section className="mb-10">
        <h2 className="text-2xl font-bold mb-3">{t('After the test')}</h2>
        <p className="text-muted">{t("Close the client and any SSH forward. Stop Port Buddy with Ctrl+C on the computer running the CLI.")}</p>
      </section>
      <nav aria-label={t('Related documentation')} className="flex flex-wrap gap-5 text-brand">
        <a href={content.source}>{t('{0} documentation', guide.label) + ' ↗'}</a>
        <Link to="/docs/tcp-tunnels">{t("TCP guides and port reservations")}</Link>
        {guide.slug !== 'ssh-behind-nat' && <Link to="/docs/guides/ssh-behind-nat">{t("Check the SSH host key")}</Link>}
      </nav>
    </GuideArticle>
  )
}
