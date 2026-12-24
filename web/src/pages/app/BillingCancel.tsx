/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { Link } from 'react-router-dom'
import { XCircleIcon } from '@heroicons/react/24/outline'
import { usePageTitle } from '../../components/PageHeader'

export default function BillingCancel() {
  usePageTitle('Payment Canceled')

  return (
    <div className="max-w-2xl mx-auto pt-12 px-4 text-center">
      <div className="bg-white border border-line rounded-2xl p-8 md:p-12 shadow-panel">
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
          <XCircleIcon className="w-12 h-12 text-red-700" />
        </div>
        
        <h1 className="text-3xl font-bold text-ink mb-4">Payment Canceled</h1>
        <p className="text-muted text-lg mb-10">
          Your payment process was canceled. No charges were made to your account.
          If you encountered any issues, please feel free to contact our support.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/app/billing"
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-all"
          >
            Back to Billing
          </Link>
          <Link
            to="/app"
            className="w-full sm:w-auto px-8 py-3 bg-canvas hover:bg-slate-100 text-ink rounded-lg font-semibold transition-all border border-line"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
