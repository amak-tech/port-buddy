import { useEffect, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowPathIcon, ClipboardIcon, CheckIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { t } from '../../i18n'
import { apiJson } from '../../lib/api'
import { usePageTitle } from '../../components/PageHeader'
import { ConfirmModal } from '../../components/Modal'

export function AdminLink({ page, query, children }: { page: string, query: string, children: ReactNode }) {
  return <Link className="font-medium hover:underline" to={`/app/admin/${page}?q=${encodeURIComponent(query)}`}>{children}</Link>
}

export function CopyId({ value, label }: { value: string, label: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'error'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 2400)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setState('ok')
    } catch {
      setState('error')
    }
  }
  return <button className="admin-copy" title={value} onClick={copy} aria-live="polite">
    {state === 'ok' ? <CheckIcon /> : <ClipboardIcon />}
    {state === 'error' ? value : state === 'ok' ? t("Copied") : label}
  </button>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode, tone?: 'good' | 'bad' | 'neutral' }) {
  return <span className={`admin-badge ${tone}`}>{children}</span>
}

type Action = { title: string, message: string, label: string, path: string, dangerous?: boolean }
type Column<T> = [label: string, render: (row: T) => ReactNode]
type Filter<T> = [id: string, label: string, match: (row: T) => boolean]
interface Props<T> {
  title: string
  endpoint: string
  hint: string
  rowKey: (row: T) => string
  columns: Column<T>[]
  filters: Filter<T>[]
  action?: (row: T) => Action | null
  note?: string
  summary?: (rows: T[]) => ReactNode
}
const size = 20

export function Refresh({ reload, busy }: { reload: () => void, busy: boolean }) {
  return <button className="btn text-sm !px-3" onClick={reload} disabled={busy} aria-label={t("Refresh")}>
    <ArrowPathIcon className={`h-5 w-5 ${busy ? 'animate-spin' : ''}`} />
    <span className="hidden sm:inline">{t("Refresh")}</span>
  </button>
}

export default function AdminList<T>({ title, endpoint, hint, rowKey, columns, filters, action, note, summary }: Props<T>) {
  usePageTitle(title)
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const filter = filters.find(([id]) => id === params.get('filter'))
  const [rows, setRows] = useState<T[]>([])
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<Action | null>(null)
  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [query])
  const [updated, setUpdated] = useState(false)
  const reload = () => setRevision(n => n + 1)
  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setPage(0)
    setUpdated(false)
    setParams(next, { replace: true })
  }

  useEffect(() => {
    const abort = new AbortController()
    setLoading(true)
    setError('')
    const timer = window.setTimeout(async () => {
      try {
        const url = '/api/admin/' + endpoint + '?search=' + encodeURIComponent(query.trim())
        const result = await apiJson<T[]>(url, { signal: abort.signal })
        if (!abort.signal.aborted) setRows(result)
      } catch {
        if (!abort.signal.aborted) setError(t("Unable to load data. Please refresh."))
      } finally {
        if (!abort.signal.aborted) setLoading(false)
      }
    }, query ? 250 : 0)
    return () => { abort.abort(); clearTimeout(timer) }
  }, [endpoint, query, revision])

  async function submit() {
    if (!pending || saving) return
    setSaving(true)
    setUpdated(false)
    try {
      await apiJson<void>(pending.path, { method: 'POST' })
      setUpdated(true)
      reload()
    } catch {
      setError(t("Action failed. Refresh to check the current status."))
    } finally {
      setSaving(false)
    }
  }

  const matches = filter ? rows.filter(filter[2]) : rows
  const pages = Math.ceil(matches.length / size)
  const current = Math.max(0, Math.min(page, pages - 1))
  const visible = matches.slice(current * size, (current + 1) * size)
  return (
    <div className="admin-list max-w-7xl">
      <div className="admin-tools">
        <label className="relative flex items-center min-w-0">
          <MagnifyingGlassIcon className="absolute left-3 h-5 w-5 text-muted"/>
          <input className="pl-10 pr-11" type="text" placeholder={hint} aria-label={hint}
            value={query} onChange={e => change('q', e.target.value)} />
          {query && <button className="absolute right-0 p-3" onClick={() => change('q', '')} aria-label={t("Clear search")}><XMarkIcon className="h-5 w-5" /></button>}
        </label>
        <select className="px-3" aria-label={t("Filter")} value={filter?.[0] ?? ''} onChange={e => change('filter', e.target.value)}>
          <option value="">{t("All records")}</option>
          {filters.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <Refresh reload={reload} busy={loading || saving} />
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted my-4" role="status">
        <span>{loading ? t("Loading…") : error ? '' : t("Found {0}", matches.length)}</span>
        {updated && !error && !loading && <span className="text-emerald-700">{t("Changes saved")}</span>}
        {note && <span>{note}</span>}
      </div>
      {!loading && !error && matches.length > 0 && summary?.(matches)}
      {error && <div className="admin-error" role="alert">{error}</div>}
      {!loading && !error && (visible.length === 0 ? <div className="admin-empty">{t("No matching records")}</div> :
        <div className="admin-grid">
          <table className="record-table">
            <thead><tr>{columns.map(([label]) => <th key={label}>{label}</th>)}{action && <th>{t("Actions")}</th>}</tr></thead>
            <tbody>{visible.map(row => {
              const task = action?.(row)
              return <tr key={rowKey(row)}>
                {columns.map(([label, render]) => <td key={label} data-label={label}><div>{render(row)}</div></td>)}
                {action && <td data-label={t("Actions")}>{task ?
                  <button disabled={saving} className={`admin-action ${task.dangerous ? 'text-red-700' : 'text-brand'}`}
                    onClick={() => setPending(task)}>{task.label}</button> : t("Current account")}</td>}
              </tr>
            })}</tbody>
          </table>
        </div>)}
      {pages > 1 && !loading && !error && <div className="flex items-center justify-between mt-5 text-sm gap-2">
        <button className="btn !px-3" disabled={!current} onClick={() => { setPage(current - 1); window.scrollTo(0, 0) }}>{t("Previous")}</button>
        <span>{current + 1} / {pages}</span>
        <button className="btn !px-3" disabled={current + 1 === pages} onClick={() => { setPage(current + 1); window.scrollTo(0, 0) }}>{t("Next")}</button>
      </div>}
      {pending && <ConfirmModal isOpen title={pending.title} message={pending.message}
        confirmText={pending.label} isDangerous={pending.dangerous}
        onClose={() => setPending(null)} onConfirm={() => void submit()} />}
    </div>
  )
}
