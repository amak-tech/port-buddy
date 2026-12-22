import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { type ServiceGuide } from '../../../config/serviceGuides'
import { language, t } from '../../../i18n'
import GuideArticle, { type GuideDef } from './GuideArticle'
import { cachedGuide, loadGuide } from './serviceContent'
import TcpArticle from './TcpArticle'

export default function ServiceArticle({ guide }: { guide: ServiceGuide }) {
  const [content, setContent] = useState(() => cachedGuide(guide))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!content) loadGuide(guide).then(setContent, () => setFailed(true))
  }, [guide, content])

  if (failed) return <button className="btn" onClick={() => location.reload()}>{t('Reload guide')}</button>
  if (!content) return <p role="status">{t('Loading…')}</p>
  if (content.transport === 'tcp') return <TcpArticle guide={guide} content={content} />

  const { port, endpoint, source, example, setupExample } = content
  const copy = content[language]
  const hosted = guide.group === 'selfHosted'
  const article: GuideDef = {
    path: guide.path,
    title: guide.title,
    intro: copy.intro,
    prerequisites: [
      t('Port Buddy CLI installed and signed in on the machine that can reach the local port.'),
      copy.prerequisite
    ],
    sections: [{
      name: t('Connect {0} to Port Buddy', guide.label),
      steps: [
        { ...copy.prepare, command: example },
        {
          name: t('Open the HTTPS tunnel'),
          text: hosted
            ? t('Run this on the machine hosting your test instance. Replace {0} with its local HTTP port. The entire service becomes reachable from the internet. Keep authentication enabled and stop the tunnel with Ctrl+C after testing.', port)
            : t('Keep the local service running. In another terminal on the same host, run the command below. Replace {0} if your local port differs. The tunnel publishes the entire port. Use only a dedicated test listener and keep debug panels private.', port),
          command: `portbuddy --no-request-log ${port}`,
          resultText: hosted
            ? t('Use the HTTPS address printed by the CLI. The hostname below is an example.')
            : t('Replace the example hostname with the HTTPS hostname printed by the CLI. Keep this path if you used the example route.'),
          resultOutput: 'https://tunnel.example' + endpoint
        },
        { ...copy.configure, command: setupExample },
        copy.test,
        copy.troubleshoot
      ]
    }]
  }

  return (
    <GuideArticle guide={article}>
      {!hosted && guide.slug !== 'n8n-webhook' && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-3">{t('After the test')}</h2>
          <p className="text-muted">{t('Remove the test subscription or restore the previous callback before stopping the tunnel with Ctrl+C. If you use this integration regularly, reserve a subdomain in your account so the callback URL stays the same.')}</p>
        </section>
      )}
      <nav aria-label={t('Related documentation')} className="flex flex-wrap gap-5 text-brand">
        <a href={source}>{t('{0} documentation', guide.label) + ' ↗'}</a>
        <Link to="/docs/http-tunnels">{t('Use a stable hostname')}</Link>
        {!hosted && <Link to="/use-cases/webhook-testing">{t('Check a webhook receiver')}</Link>}
      </nav>
    </GuideArticle>
  )
}
