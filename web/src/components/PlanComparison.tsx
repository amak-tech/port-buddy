/*
 * Copyright (c) 2025 AMAK Inc. All rights reserved.
 */

import { t } from '../i18n'
import { CheckIcon } from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'
import { EXTRA_TUNNEL_NOTE, OFFERS, PLAN_COMPARISON, priceLabel } from '../config/plans'
import { track } from '../lib/analytics'

export default function PlanComparison() {
  return (
    <div className="mt-12">
      <div className="grid lg:grid-cols-3 gap-6">
        {OFFERS.map(offer => (
          <article key={offer.id} className={`flex flex-col p-7 rounded-3xl border ${offer.id === 'developer'
            ? 'border-indigo-400/60 bg-indigo-500/10' : 'border-line bg-canvas'}`}>
            <h3 className="text-lg font-semibold text-brand">{offer.name}</h3>
            <p className="my-4 text-muted"><strong className="text-ink text-4xl">{priceLabel(offer)}</strong>{' ' + t('/month')}</p>
            <p className="text-sm text-body">{offer.tagline}</p>
            <ul className="space-y-4 my-8 flex-1 text-sm">
              {[offer.tunnels === 1 ? t('1 concurrent tunnel') : t('{0} concurrent tunnels', offer.tunnels), ...offer.features].map(feature => (
                <li key={feature} className="flex gap-2 text-ink">
                  <CheckIcon className="w-5 h-5 text-brand shrink-0" />{feature}
                </li>
              ))}
            </ul>
            <Link to={offer.to} onClick={() => track('select_plan', { offer: offer.id })}
              className={`btn justify-center ${offer.id === 'developer' ? 'btn-primary' : 'panel hover:bg-canvas'}`}>
              {offer.action}
            </Link>
          </article>
        ))}
      </div>
      <p className="text-center my-6 text-sm text-muted">{EXTRA_TUNNEL_NOTE}</p>
      <details className="panel rounded-2xl p-3 md:p-6">
        <summary className="text-center cursor-pointer text-brand font-semibold">{t("Compare all features")}</summary>
        <table className="w-full text-center table-fixed mt-5 text-xs md:text-base text-body">
          <caption className="sr-only">{t("Monthly plans and included features")}</caption>
          <thead>
            <tr>
              <th scope="col" className="text-left w-[31%]">{t("Feature")}</th>
              {OFFERS.map(offer => <th key={offer.id} scope="col" className="break-words">{offer.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {PLAN_COMPARISON.map(row => (
              <tr key={row.feature} className="border-t border-line">
                <th scope="row" className="py-3 text-left font-normal break-words">{row.feature}</th>
                {row.values.map((value, i) => <td key={OFFERS[i].id} className="break-words">{value}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
