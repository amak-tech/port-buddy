import { t } from '../i18n'
import { useState, type ReactNode } from 'react'
import {
  ArrowRightIcon, CircleStackIcon, CubeIcon, GlobeAltIcon,
  LockClosedIcon, SignalIcon, WindowIcon
} from '@heroicons/react/24/outline'
import { TCP_MIN_PRICE_LABEL } from '../config/plans'
import { track } from '../lib/analytics'
import CodeBlock from './CodeBlock'
import TunnelArt from './TunnelArt'

const examples = [
  { name: "Web app", label: t("Web app"), icon: WindowIcon, protocol: 'HTTP', port: '3000', address: 'https://demo.portbuddy.dev' },
  { name: "Webhook", label: t("Webhook"), icon: SignalIcon, protocol: 'HTTP', port: '8080', address: 'https://demo.portbuddy.dev/hooks' },
  { name: 'Bedrock', icon: CubeIcon, protocol: 'UDP', port: '19132', address: 'net-proxy-1.portbuddy.dev:42123' },
  { name: 'Postgres', icon: CircleStackIcon, protocol: 'TCP', port: '5432', address: 'net-proxy-1.portbuddy.dev:43452' }
]

export default function TunnelExample({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(examples[0])
  const [port, setPort] = useState(active.port)
  const valid = Number(port) > 0 && Number(port) <= 65535
  const http = active.protocol === 'HTTP'
  const command = `portbuddy ${http ? '' : active.protocol.toLowerCase() + ' '}${Number(port)}`
  const AddressIcon = http ? LockClosedIcon : GlobeAltIcon

  return (
    <section className="container hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <div className="hero-copy">{children}</div>
        <TunnelArt local={`localhost:${valid ? Number(port) : '…'}`}
          address={http ? 'demo.portbuddy.dev' : t("Public {0} · {1}", active.protocol, active.address.split(':')[1])} />
      </div>
      <div className="playground">
        <div className="demo-header">
          <div role="group" aria-label={t("Tunnel examples")} className="demo-tabs">
            {examples.map(example => (
              <button key={example.name} type="button" aria-pressed={active === example}
                onClick={() => {
                  setActive(example)
                  setPort(example.port)
                  track('select_example', { example: example.name })
                }}>
                <example.icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                {example.label ?? example.name}
              </button>
            ))}
          </div>
          <span className="demo-label"><span />{" " + t("Interactive demo")}</span>
        </div>
        <div className="demo-body">
          <div className="min-w-0">
            <div className="demo-caption">
              <span>{t("Run in your terminal")}</span>
              <label>{t("Port")}<input aria-label={t("Local port")} inputMode="numeric" maxLength={5} value={port}
                  aria-invalid={!valid} onFocus={e => e.target.select()}
                  onChange={e => setPort(e.target.value.replace(/\D/g, ''))} />
              </label>
            </div>
            {valid ? <CodeBlock key={command} code={command} /> :
              <p role="alert" className="py-4 text-red-700">{t("Enter a port from 1 to 65535.")}</p>}
          </div>
          <div className="demo-direction"><ArrowRightIcon className="w-5 h-5" strokeWidth={2} /></div>
          <div className="min-w-0" aria-live="polite">
            <div className="demo-caption">
              <span>{http ? t("Public URL") : t("Public address")}</span>
              <small>{active.protocol === 'TCP' ? t("TCP · From {0}", TCP_MIN_PRICE_LABEL) : t("{0} · Free", active.protocol)}</small>
            </div>
            <div className="demo-address" key={active.name}>
              <AddressIcon className="w-5 h-5 shrink-0" strokeWidth={1.9} />
              <code>{valid ? active.address : '—'}</code>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
