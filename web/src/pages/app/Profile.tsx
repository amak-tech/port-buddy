/*
 * Copyright (c) 2026 AMAK Inc. All rights reserved.
 */

import { t } from '../../i18n'
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { usePageTitle } from '../../components/PageHeader'
import { apiJson } from '../../lib/api'
import { UserCircleIcon } from '@heroicons/react/24/outline'

export default function Profile() {
  const { user, refresh } = useAuth()
  usePageTitle(t("Personal Details"))
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [orig, setOrig] = useState<{ firstName: string, lastName: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setMessage(null)
      try {
        const details = await apiJson<{ user: { firstName?: string, lastName?: string } }>(
          '/api/users/me/details'
        )
        if (cancelled) return
        const first = details.user?.firstName || ''
        const last = details.user?.lastName || ''
        setFirstName(first)
        setLastName(last)
        setOrig({ firstName: first, lastName: last })
      } catch {
        if (!firstName && !lastName && (user?.name || '')) {
          const parts = (user?.name || '').trim().split(/\s+/)
          if (parts.length > 0) setFirstName(parts[0])
          if (parts.length > 1) setLastName(parts.slice(1).join(' '))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const isChanged = useMemo(() => {
    if (!orig) return true
    return (
      (firstName || '').trim() !== (orig.firstName || '').trim() ||
      (lastName || '').trim() !== (orig.lastName || '').trim()
    )
  }, [orig, firstName, lastName])

  async function onSave() {
    setSaving(true)
    setMessage(null)
    try {
      await apiJson('/api/users/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ firstName: firstName.trim(), lastName: lastName.trim() })
      })
      await refresh()
      setOrig({ firstName, lastName })
      setMessage(t("Profile updated."))
    } catch {
      setMessage(t("Failed to update profile. Please try again later."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ink">{t("Personal Details")}</h2>
        <p className="text-muted mt-1">{t("Manage your personal information.")}</p>
      </div>

      <div className="bg-white border border-line rounded-xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none"></div>

        <div className="flex items-center gap-5 mb-8">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={t("avatar")} className="shrink-0 w-14 h-14 sm:w-20 sm:h-20 rounded-full border-4 border-line shadow-panel" />
          ) : (
            <div className="shrink-0 w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-panel">
              {user?.name?.[0] || user?.email?.[0] || '?'}
            </div>
          )}
          <div>
            <div className="text-xl font-bold text-ink">{user?.name || t("Unknown User")}</div>
            <div className="text-muted">{user?.email}</div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-body mb-2">{t("First Name")}</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <UserCircleIcon className="h-5 w-5 text-quiet" />
                 </div>
                 <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full pl-10 bg-canvas border border-line rounded-lg py-2.5 text-ink placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  placeholder={t("John")}
                  disabled={loading}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-body mb-2">{t("Last Name")}</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <UserCircleIcon className="h-5 w-5 text-quiet" />
                 </div>
                 <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="block w-full pl-10 bg-canvas border border-line rounded-lg py-2.5 text-ink placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  placeholder={t("Doe")}
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>

        {message && (
           <div className={`mt-6 p-3 rounded-lg text-sm ${message.includes('Failed') ? 'bg-red-500/10 text-red-700 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'}`}>
             {message}
           </div>
        )}

        <div className="mt-8 pt-6 border-t border-line flex justify-end">
          <button 
            className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
              isChanged 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-panel'
                : 'bg-canvas text-quiet cursor-not-allowed'
            }`}
            onClick={() => { void onSave() }} 
            disabled={saving || loading || !isChanged}
          >
            {saving ? t("Saving...") : isChanged ? t("Save Changes") : t("Saved")}
          </button>
        </div>
      </div>
    </div>
  )
}
