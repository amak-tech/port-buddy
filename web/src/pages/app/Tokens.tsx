import { t as tr, language } from '../../i18n'
import { useEffect, useMemo, useState } from 'react'
import { apiJson } from '../../lib/api'
import Link from '../../components/SiteLink'
import { useAuth } from '../../auth/AuthContext'
import { usePageTitle } from '../../components/PageHeader'
import { ConfirmModal } from '../../components/Modal'
import { 
  KeyIcon, 
  TrashIcon, 
  ClipboardDocumentIcon, 
  CheckIcon,
  PlusIcon 
} from '@heroicons/react/24/outline'

type TokenItem = { id: string, label: string, createdAt: string, revoked: boolean, lastUsedAt?: string }

export default function Tokens() {
  const { user } = useAuth()
  usePageTitle(tr("Access Tokens"))
  const hasUser = useMemo(() => !!user, [user])
  const [tokens, setTokens] = useState<TokenItem[]>([])
  const [loading, setLoading] = useState(false)
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [newLabel, setNewLabel] = useState('cli')
  const [justCreatedToken, setJustCreatedToken] = useState<string | null>(null)
  
  // Dialog state
  const [revokeId, setRevokeId] = useState<string | null>(null)

  useEffect(() => {
    if (!hasUser) return
    void loadTokens().finally(() => setIsInitialLoad(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasUser])

  async function loadTokens() {
    setLoading(true)
    try {
      const list = await apiJson<TokenItem[]>('/api/tokens')
      setTokens(list)
    } catch {
      setTokens([])
    } finally {
      setLoading(false)
    }
  }

  async function createToken() {
    setLoading(true)
    try {
      const resp = await apiJson<{ token: string }>('/api/tokens', { method: 'POST', body: JSON.stringify({ label: newLabel || 'cli' }) })
      setJustCreatedToken(resp.token as string)
      await loadTokens()
    } catch {
      // noop
    } finally {
      setLoading(false)
    }
  }

  async function revokeToken(id: string) {
    setLoading(true)
    try {
      await apiJson(`/api/tokens/${id}`, { method: 'DELETE' })
      setTokens(current => current.map(t => 
        t.id === id ? { ...t, revoked: true } : t
      ))
    } catch (err) {
      console.error('Failed to revoke token', err)
    } finally {
      setLoading(false)
      setRevokeId(null)
    }
  }

  return (
    <div className="max-w-6xl">
      <ConfirmModal
        isOpen={!!revokeId}
        onClose={() => setRevokeId(null)}
        onConfirm={() => {
            if (revokeId) void revokeToken(revokeId)
        }}
        title={tr("Revoke Token")}
        message={tr("Are you sure you want to revoke this token? This action cannot be undone and any applications using this token will lose access.")}
        confirmText={tr("Revoke")}
        isDangerous
      />

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ink">{tr("Access Tokens")}</h2>
        <p className="text-muted mt-1">{tr("Generate and manage API tokens to authenticate the CLI.")}</p>
      </div>

      <div className="bg-white border border-line rounded-xl p-6 mb-8 shadow-panel">
        <div className="flex flex-wrap justify-between gap-2 mb-4">
          <h3 className="text-lg font-medium text-ink">{tr("Generate New Token")}</h3>
          <Link className="text-brand hover:underline" to="/agents#token">{tr("Set up for AI agents")}</Link>
        </div>
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-body mb-2">{tr("Token Label")}</label>
            <input 
              value={newLabel} 
              onChange={(e) => setNewLabel(e.target.value)} 
              className="block w-full bg-canvas border border-line rounded-lg py-2.5 px-4 text-ink placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              placeholder={tr("e.g. MacBook Pro")}
            />
          </div>
          <button 
            className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-panel disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => { void createToken() }} 
            disabled={loading}
          >
            <PlusIcon className="w-5 h-5" />{tr("Generate")}</button>
        </div>

        {justCreatedToken && (
          <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-emerald-700 font-medium mb-1">{tr("Token generated successfully")}</div>
                <div className="text-emerald-700/70 text-sm mb-3">{tr("Make sure to copy your token now. You won't be able to see it again!")}</div>
              </div>
              <button className="text-emerald-700 hover:text-emerald-700" onClick={() => setJustCreatedToken(null)}>
                <span className="sr-only">{tr("Dismiss")}</span>
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
              </button>
            </div>
            
            <div className="relative group">
              <div className="bg-canvas border border-line rounded-lg p-3 font-mono text-sm text-emerald-700 break-all pr-12">
                {justCreatedToken}
              </div>
              <CopyButton text={justCreatedToken} />
            </div>
            
            <div className="mt-4 p-3 bg-white rounded border border-line text-muted text-xs font-mono break-all">
               {tr("Keep this token out of chat. Use PORTBUDDY_API_TOKEN or pipe it to portbuddy init --stdin.")}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {isInitialLoad ? (
          <div className="bg-white border border-line rounded-xl p-6 h-24 animate-pulse"></div>
        ) : tokens.length === 0 ? (
          <div className="bg-white border border-line rounded-xl p-12 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-canvas text-muted mb-4">
              <KeyIcon className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-medium text-ink mb-2">{tr("No tokens yet")}</h3>
            <p className="text-muted">{tr("Generate your first token to start using the CLI.")}</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {tokens.map(t => (
              <div key={t.id} className="group bg-white border border-line rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-line transition-all">
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-lg ${t.revoked ? 'bg-red-500/10 text-red-700' : 'bg-indigo-500/10 text-brand'}`}>
                    <KeyIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <div className="font-semibold text-ink text-lg">{t.label}</div>
                      {t.revoked && <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-700 border border-red-500/20">{tr("Revoked")}</span>}
                    </div>
                    <div className="text-quiet text-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span>{tr("Created") + " "}{new Date(t.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</span>
                      {t.lastUsedAt && (
                        <>
                          <span className="hidden sm:inline">•</span>
                          <span>{tr("Last used") + " "}{new Date(t.lastUsedAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                {!t.revoked && (
                  <button 
                    className="w-full sm:w-auto sm:self-center px-4 py-2 text-sm font-medium text-red-700 hover:text-red-700 hover:bg-red-500/10 rounded-lg border border-transparent hover:border-red-500/20 transition-all flex items-center gap-2 justify-center"
                    onClick={() => setRevokeId(t.id)}
                  >
                    <TrashIcon className="w-4 h-4" />{tr("Revoke")}</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button 
      onClick={copy}
      className="absolute top-2 right-2 p-1.5 rounded-md bg-canvas hover:bg-slate-100 text-muted hover:text-ink transition-all"
      title={tr("Copy to clipboard")}
    >
      {copied ? <CheckIcon className="w-4 h-4 text-emerald-700" /> : <ClipboardDocumentIcon className="w-4 h-4" />}
    </button>
  )
}
