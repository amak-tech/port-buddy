/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { t } from '../i18n'
import { FormEvent, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function Passcode() {
  const [sp] = useSearchParams()
  const [passcode, setPasscode] = useState('')
  const targetDomain = sp.get('target_domain') || ''

  const protocol = useMemo(() => window.location.protocol, [])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!targetDomain || !passcode) return
    const url = `${protocol}//${targetDomain}/?passcode=${encodeURIComponent(passcode)}`
    window.location.href = url
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md bg-white backdrop-blur border border-line rounded-2xl p-6 shadow-panel">
        <h1 className="text-xl font-semibold text-ink mb-2">{t("Enter passcode")}</h1>
        <p className="text-muted text-sm mb-6">{targetDomain ? t("This tunnel is protected. Enter the passcode to proceed to") + ' ' : t('This tunnel is protected')}
          {targetDomain && (
            <span className="text-ink font-mono">{targetDomain}</span>
          )}.
        </p>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-body mb-1" htmlFor="passcode">{t("Passcode")}</label>
            <input
              id="passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full bg-canvas border border-line rounded-lg px-3 py-2 text-ink placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={t("Enter passcode")}
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!passcode || !targetDomain}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >{t("Continue")}</button>
        </form>
      </div>
    </div>
  )
}
