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

import { t } from '../../i18n'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EllipsisHorizontalIcon, LockClosedIcon, LockOpenIcon, CheckCircleIcon, XCircleIcon, ClipboardIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../../lib/api'
import { usePageTitle } from '../../components/PageHeader'
import { formatDateTime } from '../../lib/utils'
import { ConfirmModal } from '../../components/Modal'

export type AdminAccountRow = {
  accountId: string
  name: string
  plan: string
  extraTunnels: number
  activeTunnels: number
  blocked: boolean
  createdAt: string
}

export default function AdminAccounts() {
  usePageTitle(t("Admin • Accounts"))

  const [rows, setRows] = useState<AdminAccountRow[] | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [search, setSearch] = useState<string>('')
  const [confirmBlock, setConfirmBlock] = useState<AdminAccountRow | null>(null)

  const refresh = (s?: string) => {
    const qs = s && s.trim().length > 0 ? `?search=${encodeURIComponent(s.trim())}` : ''
    void apiJson<AdminAccountRow[]>(`/api/admin/accounts${qs}`)
      .then(setRows)
      .catch(() => setRows([]))
  }

  useEffect(() => {
    refresh()
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-menu-root]')) setOpenMenuId(null)
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  useEffect(() => {
    const h = setTimeout(() => refresh(search), 300)
    return () => clearTimeout(h)
  }, [search])

  const onToggleBlock = async (row: AdminAccountRow) => {
    const path = row.blocked
      ? `/api/admin/accounts/${row.accountId}/unblock`
      : `/api/admin/accounts/${row.accountId}/block`
    try {
      await apiJson<void>(path, { method: 'POST' })
      refresh()
    } finally {
      setOpenMenuId(null)
    }
  }

  const copyToClipboard = (text: string) => {
    void navigator.clipboard.writeText(text)
    setOpenMenuId(null)
  }

  const data = useMemo(() => rows ?? [], [rows])

  return (
    <div className="flex flex-col max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-ink">{t("Accounts")}</h2>
        <Link to="/app/admin" className="text-sm text-muted hover:text-ink">{t("Back to Admin")}</Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white shadow-panel">
        <div className="px-6 py-4 border-b border-line bg-canvas flex items-center justify-between gap-4">
          <div className="font-semibold text-ink">{t("Accounts (")}{data.length})</div>
          <div className="ml-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Search by name or ID...")}
              className="w-72 rounded-lg bg-canvas border border-line px-3 py-2 text-sm text-ink placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-canvas">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Account Name")}</th>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Plan")}</th>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Extra tunnels")}</th>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Active tunnels")}</th>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Blocked")}</th>
                <th className="px-6 py-3 text-left font-semibold text-body">{t("Created at")}</th>
                <th className="px-6 py-3 text-right font-semibold text-body">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-quiet">{t("No accounts")}</td>
                </tr>
              )}
              {data.map((r) => (
                <tr key={r.accountId} className="border-t border-line hover:bg-canvas">
                  <td className="px-6 py-3 text-ink">{r.name}</td>
                  <td className="px-6 py-3 text-body">{r.plan}</td>
                  <td className="px-6 py-3 text-body">{r.extraTunnels}</td>
                  <td className="px-6 py-3 text-body">{r.activeTunnels}</td>
                  <td className="px-6 py-3">
                    {r.blocked ? (
                      <div className="inline-flex items-center gap-1 text-red-700"><XCircleIcon className="w-4 h-4"/> <span>{t("Yes")}</span></div>
                    ) : (
                      <div className="inline-flex items-center gap-1 text-emerald-700"><CheckCircleIcon className="w-4 h-4"/> <span>{t("No")}</span></div>
                    )}
                  </td>
                  <td className="px-6 py-3 text-muted">{formatDateTime(r.createdAt)}</td>
                  <td className="px-6 py-3 text-right">
                    <div className="relative inline-block text-left" data-menu-root>
                      <button
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-line text-muted hover:text-ink hover:bg-canvas"
                        onClick={(e) => { e.stopPropagation(); setOpenMenuId((v) => v === r.accountId ? null : r.accountId) }}
                        aria-label={t("Actions")}
                      >
                        <EllipsisHorizontalIcon className="w-5 h-5" />
                      </button>
                      {openMenuId === r.accountId && (
                        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-white shadow-panel p-1 z-20">
                          <button
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-body hover:text-ink hover:bg-canvas"
                            onClick={() => copyToClipboard(r.accountId)}
                          >
                            <ClipboardIcon className="w-4 h-4"/>{" " + t("Copy ID")}</button>
                          <div className="my-1 border-t border-line" />
                          <button
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-body hover:text-ink hover:bg-canvas"
                            onClick={() => r.blocked ? onToggleBlock(r) : setConfirmBlock(r)}
                          >
                            {r.blocked ? (
                              <><LockOpenIcon className="w-4 h-4"/>{" " + t("Unblock account")}</>
                            ) : (
                              <><LockClosedIcon className="w-4 h-4"/>{" " + t("Block account")}</>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {confirmBlock && (
        <ConfirmModal
          isOpen={!!confirmBlock}
          onClose={() => setConfirmBlock(null)}
          onConfirm={() => onToggleBlock(confirmBlock)}
          title={t("Block account?")}
          message={t("Are you sure you want to block account \"{0}\". Users will lose access until it is unblocked.", confirmBlock.name)}
          confirmText={t("Block account")}
          isDangerous
        />
      )}
    </div>
  )
}
