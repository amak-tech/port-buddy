/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { requestError, t } from '../i18n'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { apiJson } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'

export default function AcceptInvite() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const { user, loading, refresh } = useAuth()
  const navigate = useNavigate()
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'unauthenticated'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (loading) {
      return
    }

    if (!token) {
      setStatus('error')
      setError(t("Missing invitation token."))
      return
    }

    if (!user) {
      setStatus('unauthenticated')
      return
    }

    void handleAccept()
  }, [token, user, loading])

  async function handleAccept() {
    setStatus('loading')
    try {
      await apiJson(`/api/team/accept?token=${token}`, { method: 'POST' })
      setStatus('success')
      await refresh()
      setTimeout(() => navigate('/app/team'), 3000)
    } catch (err: any) {
      setStatus('error')
      setError(requestError(err, t("Failed to accept invitation.")))
    }
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
        <div className="max-w-md w-full bg-white border border-line rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-ink mb-4">{t("Login required")}</h2>
          <p className="text-muted mb-8">{t("You must be logged in to accept a team invitation.")}</p>
          <button
            onClick={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all"
          >{t("Login to Accept")}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="max-w-md w-full bg-white border border-line rounded-2xl p-8 text-center shadow-panel">
        {status === 'loading' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
            <h2 className="text-xl font-bold text-ink">{t("Accepting invitation...")}</h2>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center">
            <CheckCircleIcon className="w-16 h-16 text-emerald-700 mb-4" />
            <h2 className="text-2xl font-bold text-ink mb-2">{t("Welcome to the team!")}</h2>
            <p className="text-muted">{t("You've successfully joined the team. Redirecting you to the dashboard...")}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <XCircleIcon className="w-16 h-16 text-red-700 mb-4" />
            <h2 className="text-2xl font-bold text-ink mb-2">{t("Invitation failed")}</h2>
            <p className="text-red-700 mb-8">{error}</p>
            <button
              onClick={() => navigate('/app')}
              className="w-full py-3 bg-canvas hover:bg-slate-100 text-ink rounded-xl font-bold transition-all"
            >{t("Go to Dashboard")}</button>
          </div>
        )}
      </div>
    </div>
  )
}
