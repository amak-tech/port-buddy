/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { t } from '../../i18n'
import { useEffect, useState } from 'react'
import { usePageTitle } from '../../components/PageHeader'
import { apiJson } from '../../lib/api'
import { Link } from 'react-router-dom'

type SystemStats = { totalUsers: number, activeTunnels: number, totalAccounts: number }
 type DailyStat = { date: string, newUsersCount: number, tunnelsCount: number, paymentEvents: number }

export default function AdminPanel() {
  usePageTitle(t("Admin Control Center"))

  const [stats, setStats] = useState<SystemStats | null>(null)
  const [daily, setDaily] = useState<DailyStat[] | null>(null)

  useEffect(() => {
    void Promise.all([
      apiJson<SystemStats>('/api/admin/stats').catch(() => null),
      apiJson<DailyStat[]>('/api/admin/stats/daily').catch(() => null),
    ]).then(([s, d]) => {
      setStats(s)
      setDaily(d)
    })
  }, [])

  const formatDay = (iso: string): string => {
    const dt = new Date(iso)
    const dd = dt.getDate().toString().padStart(2, '0')
    const mm = (dt.getMonth() + 1).toString().padStart(2, '0')
    const yy = dt.getFullYear().toString().slice(-2)
    return `${dd}.${mm}.${yy}`
  }

  return (
    <div className="flex flex-col max-w-6xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/app/admin/accounts" className="bg-white border border-line rounded-xl p-6 shadow-panel hover:bg-canvas transition-colors">
          <h3 className="text-lg font-semibold text-ink mb-2">{t("Total Accounts")}</h3>
          <p className="text-3xl font-bold text-amber-700">{stats ? stats.totalAccounts : '---'}</p>
        </Link>

        <Link to="/app/admin/users" className="bg-white border border-line rounded-xl p-6 shadow-panel hover:bg-canvas transition-colors">
          <h3 className="text-lg font-semibold text-ink mb-2">{t("Total Users")}</h3>
          <p className="text-3xl font-bold text-brand">{stats ? stats.totalUsers : '---'}</p>
        </Link>

        <Link to="/app/admin/tunnels" className="bg-white border border-line rounded-xl p-6 shadow-panel hover:bg-canvas transition-colors">
          <h3 className="text-lg font-semibold text-ink mb-2">{t("Active Tunnels")}</h3>
          <p className="text-3xl font-bold text-emerald-700">{stats ? stats.activeTunnels : '---'}</p>
        </Link>
      </div>

      <div className="mt-8 bg-white border border-line rounded-xl overflow-hidden shadow-panel">
        <div className="px-6 py-4 border-b border-line bg-canvas">
          <h3 className="font-semibold text-ink">{t("Last 30 days stats")}</h3>
        </div>
        <div className="p-0 overflow-x-auto">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-canvas">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">{t("Date")}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">{t("New users")}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">{t("Tunnels")}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">{t("Payment events")}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-line">
              {daily && daily.length > 0 ? (
                daily.map((r, idx) => (
                  <tr key={idx} className="hover:bg-canvas">
                    <td className="px-6 py-3 whitespace-nowrap text-ink">{formatDay(r.date)}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-ink">{r.newUsersCount}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-ink">{r.tunnelsCount}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-ink">{r.paymentEvents}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-quiet">{daily === null ? t("Loading...") : t("No data")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
