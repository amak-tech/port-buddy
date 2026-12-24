/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { requestError, t } from '../i18n'
import { useEffect, useState } from 'react'
import Link from '../components/SiteLink'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../lib/api'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validToken, setValidToken] = useState<boolean | null>(null) // null = loading, true = valid, false = invalid

  useEffect(() => {
    if (!token) {
      setValidToken(false)
      return
    }

    apiJson(`/api/auth/password-reset/validate?token=${token}`, undefined, { skipAuth: true })
      .then(() => setValidToken(true))
      .catch(() => setValidToken(false))
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
        setError(t("Password must be at least 8 characters long"))
        return
    }

    setSubmitting(true)
    try {
      await apiJson('/api/auth/password-reset/confirm', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword: password })
      }, { skipAuth: true })
      navigate('/login', { state: { message: 'Password reset successfully. Please login.' } })
    } catch (err: any) {
      setError(requestError(err, t("Failed to reset password")))
    } finally {
      setSubmitting(false)
    }
  }

  if (validToken === null) {
      return (
        <div className="min-h-screen auth-page flex items-center justify-center relative overflow-hidden">

          <div className="w-full max-w-md p-6 relative z-10">
            <div className="bg-white border border-line rounded-3xl p-6 sm:p-9 shadow-panel backdrop-blur-sm h-64 animate-pulse">
            </div>
          </div>
        </div>
      )
  }

  if (!validToken) {
      return (
        <div className="min-h-screen auth-page flex items-center justify-center relative overflow-hidden">

          <div className="w-full max-w-md p-6 relative z-10">
            <div className="bg-white border border-line rounded-3xl p-6 sm:p-9 shadow-panel backdrop-blur-sm text-center">
               <h1 className="text-2xl font-bold text-red-700 mb-4">{t("Invalid or Expired Token")}</h1>
               <p className="text-muted mb-6">{t("This password reset link is invalid or has expired.")}</p>
               <Link to="/forgot-password" className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all">{t("Request new link")}</Link>
            </div>
          </div>
        </div>
      )
  }

  return (
    <div className="min-h-screen auth-page flex items-center justify-center relative overflow-hidden">

      
      <div className="w-full max-w-md p-6 relative z-10">
        <div className="bg-white border border-line rounded-3xl p-6 sm:p-9 shadow-panel backdrop-blur-sm">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-6">
              <div className="brand-logo">
                <img width="38" height="38" src="/favicon.svg" alt="" />Port Buddy
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-ink mb-2">{t("Set New Password")}</h1>
            <p className="text-muted text-sm">{t("Create a secure password for your account.")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 animate-in slide-in-from-top-2 fade-in duration-200">
            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-700 text-sm p-3 rounded-lg text-center">
                    {error}
                </div>
            )}
            <div>
                <label className="block text-xs font-medium text-muted mb-1">{t("New Password")}</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full bg-canvas border border-line rounded-lg px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                    placeholder={t("At least 8 characters")}
                />
                {password.length > 0 && password.length < 8 && (
                     <p className="text-xs text-yellow-700 mt-1">{t("Password is too short (min 8 chars)")}</p>
                )}
            </div>
            <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-panel"
              >{t("Set New Password")}</button>
          </form>

          <div className="mt-8 pt-6 border-t border-line text-center">
             <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors group">
              <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />{t("Back to Login")}</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
