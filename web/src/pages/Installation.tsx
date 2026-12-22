import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CommandLineIcon } from '@heroicons/react/24/outline'
import CodeBlock from '../components/CodeBlock'
import { track } from '../lib/analytics'
import { BANDWIDTH_POLICY, FREE_TIER_LINE, TCP_SHORT } from '../config/plans'
import JsonLd from '../lib/seo/JsonLd'
import { breadcrumbListSchema } from '../lib/seo/schemas'

const installSchema = breadcrumbListSchema([
  { name: 'Home', path: '/' },
  { name: 'Installation', path: '/install' }
])

const platforms = [
  { name: 'macOS', method: 'Homebrew', install: 'brew install amak-tech/tap/portbuddy' },
  { name: 'Linux', method: 'Installation script', install: 'curl -fsSL https://portbuddy.dev/install.sh | sudo bash' },
  { name: 'Windows', method: 'PowerShell', install: 'iwr https://portbuddy.dev/install.ps1 -useb | iex' },
  { name: 'Docker', method: 'Docker Hub', install: 'docker pull portbuddy/portbuddy' }
]

export default function Installation() {
  const [active, setActive] = useState('macOS')
  useEffect(() => {
    const platform = /Windows/i.test(navigator.userAgent) ? 'Windows'
      : /Linux/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent) ? 'Linux' : 'macOS'
    setActive(platform)
    track('install_page_view', { platform })
  }, [])

  return (
    <div className="container max-w-4xl py-12 md:py-20">
      <JsonLd data={installSchema} />
      <div className="text-center mb-10">
        <CommandLineIcon className="mx-auto w-10 h-10 text-indigo-400 mb-4" />
        <h1 className="text-4xl font-bold text-white mb-4">Install Port Buddy CLI</h1>
        <p className="text-slate-300">Open a free HTTPS tunnel to a local web app. No credit card required.</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40">
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-800" role="group" aria-label="Platform">
          {platforms.map(({ name }) => (
            <button key={name} type="button" aria-pressed={active === name} onClick={() => setActive(name)}
              className="p-4 text-sm text-slate-400 hover:text-white aria-pressed:bg-indigo-500/15 aria-pressed:text-indigo-200">
              {name}
            </button>
          ))}
        </div>
        <div className="p-5 md:p-8 space-y-8 text-slate-300 leading-relaxed">
          <div>
            {platforms.map(({ name, method, install }) => (
              <section key={name} hidden={active !== name} className="space-y-3">
                <h2 className="text-white text-xl font-semibold">{`1. Install for ${name} via ${method}`}</h2>
                <CodeBlock code={install} onCopy={() => track('install_command_copy', { platform: name })} />
                {name === 'Linux' && <>
                  <p>Alternatively, install with Homebrew.</p>
                  <CodeBlock code={platforms[0].install} onCopy={() => track('install_command_copy', { platform: name })} />
                </>}
                {name !== 'Docker' && (
                  <a className="inline-block text-indigo-300 hover:underline" href="https://github.com/amak-tech/port-buddy/releases/latest"
                    onClick={() => track('cli_download_click', { platform: name })}>
                    Download a binary from GitHub instead →
                  </a>
                )}
              </section>
            ))}
          </div>
          <section className="space-y-3">
            <h2 className="text-white text-xl font-semibold">2. Start a free HTTP tunnel</h2>
            <p>Keep your app running on port 3000. In a second terminal, run the command below, replacing 3000 with your port.</p>
            <details className="text-sm">
              <summary className="cursor-pointer text-indigo-300">Need a sample app?</summary>
              <p className="my-3">With Python 3 installed, run this in a new, empty directory. Files in that directory will be public. On Windows use <code>py</code> in place of <code>python3</code>.</p>
              <CodeBlock code="python3 -m http.server 3000 --bind 127.0.0.1" />
            </details>
            <div hidden={active === 'Docker'}><CodeBlock code="portbuddy 3000" /></div>
            <div hidden={active !== 'Docker'} className="space-y-3">
              <p>On Linux, use host networking. The named volume keeps your credentials across restarts.</p>
              <CodeBlock code="docker run -it --rm --network host -v portbuddy-config:/root/.port-buddy portbuddy/portbuddy 3000" />
              <p>For Docker Desktop, use the host alias. Your app must accept connections from Docker.</p>
              <CodeBlock code="docker run -it --rm -v portbuddy-config:/root/.port-buddy portbuddy/portbuddy host.docker.internal:3000" />
              <details>
                <summary className="cursor-pointer text-indigo-300">Already have a token file on Linux?</summary>
                <CodeBlock code="docker run -it --rm --network host -v ~/.port-buddy/token:/root/.port-buddy/token:ro portbuddy/portbuddy 3000" />
              </details>
            </div>
          </section>
          <section className="space-y-3">
            <h2 className="text-white text-xl font-semibold">3. Sign in once</h2>
            <p>On first launch, choose <strong>Register a new account</strong> in the terminal. Enter your email, verification code and a password. Already registered? Choose the token option and paste a key from <Link className="text-indigo-300" to="/app/tokens">Tokens</Link>.</p>
            <Link className="text-indigo-300 hover:underline" to="/docs/authentication">Manual setup with portbuddy init →</Link>
          </section>
          <section className="space-y-3">
            <h2 className="text-white text-xl font-semibold">4. Open your public URL</h2>
            <p>Open the HTTPS address printed by the CLI in your browser. You should see your local app. Keep the terminal open while sharing and press Ctrl+C to stop.</p>
            <p className="text-sm text-slate-400">Anyone with the URL can reach your app. For private demos, <Link className="text-indigo-300" to="/docs/private-tunnels">set a passcode</Link>.</p>
          </section>
        </div>
      </div>
      <div className="mt-8 text-sm text-slate-400 space-y-3">
        <p>{`${FREE_TIER_LINE} ${TCP_SHORT}. ${BANDWIDTH_POLICY}`}</p>
        <div className="flex flex-wrap gap-5 text-indigo-300">
          <Link to="/pricing">Compare plans →</Link>
          <Link to="/docs/run-as-a-service">Run as a service →</Link>
          <Link to="/docs/http-tunnels">HTTP tunnel options →</Link>
        </div>
      </div>
    </div>
  )
}
