/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../lib/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await apiJson('/api/auth/password-reset/request', {
        method: 'POST',
        body: JSON.stringify({ email })
      }, { skipAuth: true })
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset')
    } finally {
      setSubmitting(false)
    }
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
            <h1 className="text-2xl font-bold text-ink mb-2">Reset Password</h1>
            <p className="text-muted text-sm">
              Enter your email to receive a reset link.
            </p>
          </div>

          {success ? (
            <div className="text-center space-y-6">
               <div className="bg-green-500/10 border border-green-500/50 text-green-700 p-4 rounded-lg">
                  A link to reset password is sent to your email.
               </div>
               <Link to="/login" className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all">
                 Back to Login
               </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 animate-in slide-in-from-top-2 fade-in duration-200">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-700 text-sm p-3 rounded-lg text-center">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-canvas border border-line rounded-lg px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                  placeholder="name@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-panel"
              >
                Send reset link
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-line text-center">
             <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors group">
              <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
