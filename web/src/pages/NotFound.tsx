/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  HomeIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'
import React from 'react'

export default function NotFound() {
  return (
    <div className="flex flex-col gap-16 pb-24">
      <section className="relative pt-12 md:pt-36">
<div className="container relative max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-brand text-xs font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            404 — Not Found
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-ink mb-6 leading-tight">
            Oops, this tunnel seems closed
          </h1>

          <p className="text-lg md:text-xl text-muted mb-10 leading-relaxed max-w-2xl mx-auto">
            The page you’re trying to reach doesn’t exist or has moved. Double‑check the URL, or head back to a safe place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/"
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2 shadow-panel"
            >
              <HomeIcon className="w-5 h-5" />
              Go to Home
            </Link>
            <Link
              to="/install"
              className="w-full sm:w-auto px-6 py-3 bg-canvas hover:bg-slate-100 text-ink rounded-lg font-semibold transition-all flex items-center justify-center gap-2 border border-line"
            >
              Installation Guide
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-14 mx-auto max-w-3xl bg-white rounded-xl border border-line shadow-panel overflow-hidden">
            <div className="flex items-center px-4 py-3 bg-canvas border-b border-line gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
              <div className="ml-2 text-xs text-quiet font-mono">request — 404</div>
            </div>
            <div className="p-6 font-mono text-sm md:text-base overflow-x-auto text-left">
              <div className="flex items-center gap-2 text-muted mb-3">
                <span className="text-red-700">GET</span>
                <span className="text-body">/unknown</span>
                <span className="text-quiet">→</span>
                <span className="text-quiet">404 Not Found</span>
              </div>
              <div className="rounded-lg bg-canvas border border-line p-4 text-body">
                <div className="flex items-center gap-2 mb-2">
                  <MagnifyingGlassIcon className="w-4 h-4 text-quiet" />
                  <span className="text-muted">Hints</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-muted">
                  <li>Check the URL spelling.</li>
                  <li>Use the navigation above to find what you need.</li>
                  <li>Start with our Installation guide to expose a local port.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
