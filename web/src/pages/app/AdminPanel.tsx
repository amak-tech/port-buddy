import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowsRightLeftIcon, BuildingOfficeIcon, UsersIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline'
import { usePageTitle } from '../../components/PageHeader'
import { language, t } from '../../i18n'
import { apiJson } from '../../lib/api'
import { Refresh } from './AdminList'

type Totals = { totalUsers: number, activeTunnels: number, totalAccounts: number }
type Day = { date: string, newUsersCount: number, tunnelsCount: number, paymentEvents: number, failedPayments: number }
const metrics = [
  { key: 'newUsersCount', title: t("New users"), color: '#3658ed' },
  { key: 'tunnelsCount', title: t("Tunnels created"), color: '#7954d7' },
  { key: 'paymentEvents', title: t("Successful payments"), color: '#048866' },
  { key: 'failedPayments', title: t("Failed attempts"), color: '#d84a46' }
] as const

function dateLabel(date: string) {
  return new Date(date + 'T00:00:00').toLocaleDateString(language, { day: 'numeric', month: 'short' })
}

export default function AdminPanel() {
  usePageTitle(t("Overview"))
  const [data, setData] = useState<{ totals: Totals, daily: Day[], time: string }>()
  const [period, setPeriod] = useState(7)
  const [index, setIndex] = useState(0)
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    setLoading(true)
    setError(false)
    Promise.all([
      apiJson<Totals>('/api/admin/stats', { signal }),
      apiJson<Day[]>('/api/admin/stats/daily', { signal })
    ]).then(([totals, daily]) => {
      if (!signal.aborted) setData({ totals, daily, time: new Date().toLocaleTimeString(language) })
    }).catch(() => { if (!signal.aborted) setError(true) })
      .finally(() => { if (!signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [revision])

  const days = data?.daily.slice(0, period) ?? []
  const metric = metrics[index]
  const peak = Math.max(1, ...days.map(day => day[metric.key]))
  const cards = [
    { label: t("Active Tunnels"), value: data?.totals.activeTunnels, page: 'tunnels', icon: ArrowsRightLeftIcon },
    { label: t("Total Users"), value: data?.totals.totalUsers, page: 'users', icon: UsersIcon },
    { label: t("Total Accounts"), value: data?.totals.totalAccounts, page: 'accounts', icon: BuildingOfficeIcon }
  ]
  return <div className="max-w-6xl">
    <div className="flex flex-wrap justify-between gap-2 items-center mb-4">
      <span className="text-sm text-muted" aria-live="polite">{loading ? t("Loading…") : data && t("Updated at {0}", data.time)}</span>
      <Refresh busy={loading} reload={() => setRevision(r => r + 1)} />
    </div>
    {error && <p role="alert" className="admin-error">{t("Unable to load data. Please refresh.")}</p>}
    <div className="admin-totals">
      {cards.map(({ label, page, value, icon: Icon }) =>
        <Link key={page} to={'/app/admin/' + page}>
          <Icon className="w-6 h-6 text-brand" /><span>{label}</span>
          <strong>{value?.toLocaleString(language) ?? '—'}</strong>
          <ArrowUpRightIcon className="w-4 h-4 text-quiet" />
        </Link>)}
    </div>
    {data && <>
      <section className="admin-chart">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-bold">{t("Activity")}</h2>
          <div className="flex gap-1 bg-canvas p-1 rounded-xl">
            {[7, 30].map(n => <button key={n} className="admin-period" onClick={() => setPeriod(n)} aria-pressed={period === n}>
              {t("{0} days", n)}</button>)}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {metrics.map(({ key, title, color }, i) => <button className="admin-metric" key={key} aria-pressed={index === i}
            onClick={() => setIndex(i)} style={index === i ? { borderColor: color } : {}}>
            {title}<strong style={{ color }}>{days.reduce((sum, d) => sum + d[key], 0).toLocaleString(language)}</strong>
          </button>)}
        </div>
        {days.length > 0 && <div className="admin-bars" aria-hidden="true">
          {[...days].reverse().map((day, i) => <div key={day.date} title={dateLabel(day.date) + ' · ' + day[metric.key]}>
            <div style={{ height: (day[metric.key] / peak * 100) + '%', background: metric.color }}>
              {period === 7 && <b>{day[metric.key]}</b>}
            </div>
            <small>{period === 7 ? day.date.slice(5).split('-').reverse().join('.') : i % 7 === 0 ? day.date.slice(-2) : ''}</small>
          </div>)}
        </div>}
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-5 text-sm font-semibold">
          <Link to="/app/admin/payments">{t("Payment history")} →</Link>
          <Link to="/app/admin/payments?filter=failed">{t("Failed attempts")} →</Link>
          <Link to="/app/admin/accounts?filter=overdue">{t("Accounts past due")} →</Link>
        </div>
      </section>
      <div className="admin-grid">
        <table className="record-table">
          <thead><tr><th>{t("Date")}</th>{metrics.map(m => <th key={m.key}>{m.title}</th>)}</tr></thead>
          <tbody>{days.map(day => <tr key={day.date}>
            <td data-label={t("Date")}><strong>{dateLabel(day.date)}</strong></td>
            {metrics.map(m => <td key={m.key} data-label={m.title} style={day[m.key] ? { color: m.color } : {}}>{day[m.key]}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </div>
}
