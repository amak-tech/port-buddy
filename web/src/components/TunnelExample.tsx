import { useState } from 'react'
import { TCP_MIN_PRICE_LABEL } from '../config/plans'
import { track } from '../lib/analytics'

const examples = [
  { name: 'Web app', command: 'portbuddy 3000', local: 'localhost:3000', address: 'https://demo.portbuddy.dev', note: 'HTTP · Free' },
  { name: 'Webhook', command: 'portbuddy 8080', local: 'localhost:8080/hooks', address: 'https://demo.portbuddy.dev/hooks', note: 'HTTP · Free' },
  { name: 'Bedrock', command: 'portbuddy udp 19132', local: 'localhost:19132', address: 'net-proxy-1.portbuddy.dev:42123', note: 'UDP · Free' },
  { name: 'Postgres', command: 'portbuddy tcp 5432', local: 'localhost:5432', address: 'net-proxy-1.portbuddy.dev:43452', note: `TCP · From ${TCP_MIN_PRICE_LABEL}` }
]

export default function TunnelExample() {
  const [active, setActive] = useState(examples[0])
  return (
    <div className="min-w-0 rounded-2xl border border-indigo-400/25 bg-slate-950 shadow-2xl shadow-indigo-950/50">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
        <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
        <span className="ml-auto font-mono text-xs text-slate-400">portbuddy · example</span>
      </div>
      <div className="p-4 sm:p-7">
        <div role="group" aria-label="Tunnel examples" className="grid grid-cols-2 sm:grid-cols-4 gap-1">
          {examples.map(example => (
            <button key={example.name} type="button" aria-pressed={active === example}
              className="py-2 text-xs font-medium rounded-lg text-slate-400 hover:text-white aria-pressed:text-indigo-200 aria-pressed:bg-indigo-400/15"
              onClick={() => {
                setActive(example)
                track('select_example', { example: example.name })
              }}>
              {example.name}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="font-mono text-sm mt-8 space-y-5">
          <p className="text-white"><span className="text-indigo-400 select-none">$ </span>{active.command}</p>
          <p className="text-emerald-400 text-xs">{`● Online · ${active.note}`}</p>
          <div className="border-l-2 border-indigo-400/50 pl-4 space-y-2 break-all">
            <p className="text-indigo-300">{active.address}</p>
            <p className="text-slate-400">{`↳ ${active.local}`}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
