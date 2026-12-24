import { requestError, t, statusLabel } from '../../i18n'
import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { usePageTitle } from '../../components/PageHeader'
import { CheckIcon, ArrowLeftIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline'
import { apiJson } from '../../lib/api'
import { track } from '../../lib/analytics'
import { ConfirmModal } from '../../components/Modal'
import {
  EXTRA_TUNNEL_BLOCK,
  EXTRA_TUNNEL_PRICE,
  PLANS,
  PLAN_LIST,
  PRICE_CURRENCY_SYMBOL,
  TCP_ENTITLEMENT_DETAIL,
  TCP_MIN_EXTRA_TUNNELS,
  billingOffer,
  priceLabel,
  type PlanId
} from '../../config/plans'

export default function Billing() {
  usePageTitle(t("Billing"))
  const { user, refresh } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const offer = billingOffer(searchParams.get('offer'))
  const [pendingExtra, setPendingExtra] = useState<number | null>(() =>
    offer?.id === 'developer' && user?.plan === 'pro' && !user.tcpEnabled && !user.extraTunnels
      ? TCP_MIN_EXTRA_TUNNELS : null
  )
  const [loading, setLoading] = useState(false)
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean,
    title: string,
    message: string,
    onConfirm: () => void,
    isDangerous?: boolean
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDangerous: false
  })

  useEffect(() => {
    if (searchParams.get('success')) {
      setSuccess(true)
      refresh()
      // Remove query param
      const newParams = new URLSearchParams(searchParams)
      newParams.delete('success')
      setSearchParams(newParams, { replace: true })
    }
    if (searchParams.get('canceled')) {
      setError(t("Payment was canceled."))
      const newParams = new URLSearchParams(searchParams)
      newParams.delete('canceled')
      setSearchParams(newParams, { replace: true })
    }
  }, [searchParams, refresh, setSearchParams])

  // Cards are built from the shared plan config rather than a local copy: this page used to carry
  // its own hardcoded prices and feature list, which is how the site ended up describing TCP four
  // different ways.
  const plans: { key: PlanId, name: string, price: string, period: string, description: string, features: readonly string[] }[] =
    PLAN_LIST.map((plan) => ({
      key: plan.id,
      name: plan.name,
      price: priceLabel(plan),
      period: t('/mo'),
      description: plan.tagline,
      features: plan.features
    }))

  const currentPlanKey = user?.plan || 'pro'
  const extraTunnels = user?.extraTunnels || 0
  const baseTunnels = user?.baseTunnels || 1
  const activeTunnels = user?.activeTunnels || 0
  const subscriptionStatus = user?.subscriptionStatus
  const effectiveExtra = pendingExtra !== null ? pendingExtra : extraTunnels

  const planPrice = PLANS[currentPlanKey as PlanId].priceMonthly
  const extraCost = effectiveExtra * EXTRA_TUNNEL_PRICE
  const totalMonthly = planPrice + extraCost
  const increment = EXTRA_TUNNEL_BLOCK

  const getLimitForPlan = (planKey: string) => {
    return PLANS[planKey as PlanId].freeTunnels;
  };

  const handleUpdate = async () => {
    if (pendingExtra === null || pendingExtra === extraTunnels) return

    const newLimit = baseTunnels + pendingExtra;
    if (pendingExtra < extraTunnels && activeTunnels > newLimit) {
      setConfirmConfig({
        isOpen: true,
        title: t("Reduce Tunnel Limit"),
        message: t("Reducing extra tunnels will lower your total limit to {0}. You currently have {1} active tunnels. Excess tunnels will be automatically closed. Do you want to proceed?", newLimit, activeTunnels),
        onConfirm: () => performUpdate(),
        isDangerous: true
      });
      return;
    }

    performUpdate();
  }

  const performUpdate = async () => {
    if (pendingExtra === null) return;

    setError(null)
    setUpdating(true)
    setLoading(true)
    try {
      const response = await apiJson('/api/users/me/account/tunnels', {
        method: 'PATCH',
        body: JSON.stringify({ extraTunnels: pendingExtra })
      })
      
      if (response.checkoutUrl) {
        track('checkout_started', { offer: 'extra_tunnels' })
        window.location.href = response.checkoutUrl
        return
      }

      await refresh()
      setPendingExtra(null)
      setSuccess(true)
    } catch (e: any) {
      setError(requestError(e, t("Failed to update tunnels")))
    } finally {
      setUpdating(false)
      setLoading(false)
    }
  }

  const changePending = (newExtra: number) => {
    if (newExtra < 0) return
    setPendingExtra(newExtra)
  }

  const handleUpgrade = async (planKey: string) => {
    const isDowngrade = currentPlanKey === 'team' && planKey === 'pro';
    const newLimit = getLimitForPlan(planKey) + (isDowngrade ? 0 : extraTunnels);
    
    if (isDowngrade) {
        setConfirmConfig({
            isOpen: true,
            title: t("Downgrade to PRO"),
            message: t("Cancelling your TEAM subscription will reset your extra tunnels to 0 and downgrade your account to PRO. Do you want to proceed?"),
            onConfirm: () => checkTunnelLimitAndUpgrade(planKey, newLimit),
            isDangerous: true
        });
        return;
    } else if (subscriptionStatus === 'active') {
        setConfirmConfig({
            isOpen: true,
            title: t("Switch Plan"),
            message: t("Switching to {0} will cancel your current subscription and reset extra tunnels to 0. You will be redirected to payment for the new plan. Do you want to proceed?", planKey.toUpperCase()),
            onConfirm: () => checkTunnelLimitAndUpgrade(planKey, newLimit),
            isDangerous: false
        });
        return;
    }

    checkTunnelLimitAndUpgrade(planKey, newLimit);
  }

  const checkTunnelLimitAndUpgrade = (planKey: string, newLimit: number) => {
    if (activeTunnels > newLimit) {
        setConfirmConfig({
            isOpen: true,
            title: t("Reduce Tunnel Limit"),
            message: t("This change will reduce your tunnel limit to {0}. You currently have {1} active tunnels. Excess tunnels will be automatically closed. Do you want to proceed?", newLimit, activeTunnels),
            onConfirm: () => performUpgrade(planKey),
            isDangerous: true
        });
        return;
    }

    performUpgrade(planKey);
  }

  const performUpgrade = async (planKey: string) => {
    setError(null)
    setLoading(true)
    try {
      if (subscriptionStatus === 'active') {
        await apiJson('/api/payments/cancel-subscription', {
          method: 'POST'
        })
        await refresh()
      }

      if (planKey === 'pro') {
          setSuccess(true)
          return
      }

      const { url } = await apiJson('/api/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ plan: planKey.toUpperCase() })
      })
      track('checkout_started', { offer: 'team' })
      window.location.href = url
    } catch (e: any) {
      setError(requestError(e, t("Failed to initiate checkout")))
    } finally {
      setLoading(false)
    }
  }

  const handleManageBilling = async () => {
    setError(null)
    setLoading(true)
    try {
      const { url } = await apiJson('/api/payments/create-portal-session', {
        method: 'POST'
      })
      window.location.href = url
    } catch (e: any) {
      setError(requestError(e, t("Failed to initiate portal session")))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-ink">{t("Billing & Plans")}</h2>
          <p className="text-muted mt-1">{t("Choose the plan that fits your needs.")}</p>
        </div>
        {subscriptionStatus && (
          <div className="flex flex-wrap items-center gap-2 bg-white border border-line px-4 py-2 rounded-xl">
            <span className="text-sm text-muted">{t("Subscription Status:")}</span>
            <span className={`text-sm font-bold uppercase tracking-wider ${
              subscriptionStatus === 'active' ? 'text-green-700' :
              subscriptionStatus === 'past_due' ? 'text-yellow-700' : 'text-red-700'
            }`}>
              {statusLabel(subscriptionStatus)}
            </span>
          </div>
        )}
      </div>

      {offer && (
        <p className="mb-8 rounded-xl bg-indigo-500/10 p-4 text-brand">
          {offer.id === 'developer'
            ? user?.tcpEnabled ? t("TCP is already enabled on your account.")
              : t("Developer uses Pro with {0} extra tunnels. Review the total below before updating your subscription.", TCP_MIN_EXTRA_TUNNELS)
            : user?.plan === 'team' ? t("You already have Team.") : t("You selected Team. Review the Team card below to upgrade.")}
        </p>
      )}

      {success && (
        <div className="mb-8 p-4 bg-green-900/30 border border-green-500/50 rounded-xl text-green-700 text-center">{t("Success! Your subscription has been updated.")}</div>
      )}

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto lg:mx-0">
        {plans.map((p) => {
           const isCurrent = p.key === currentPlanKey
           const isSelected = offer?.id === 'team' ? p.key === 'team' : offer?.id === 'developer' && isCurrent

           return (
            <div 
              key={p.key} 
              className={`relative flex flex-col p-8 rounded-2xl border transition-all duration-300 ${
                isSelected
                  ? 'bg-white border-indigo-500 shadow-panel'
                  : 'bg-white border-line hover:border-line'
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-indigo-600 text-white text-xs font-bold uppercase tracking-wide rounded-full shadow-panel">{t("Selected")}</div>
              )}

              <div className="mb-6">
                <h3 className={`text-lg font-bold ${isSelected ? 'text-ink' : 'text-ink'}`}>{p.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-ink">{p.price}</span>
                  {p.period && <span className="text-quiet">{p.period}</span>}
                </div>
                <p className="text-muted text-sm mt-2">{p.description}</p>
              </div>

              <ul className="space-y-4 mb-8 flex-1">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-body">
                    <CheckIcon className={`w-5 h-5 flex-shrink-0 ${isSelected ? 'text-brand' : 'text-quiet'}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {isCurrent && (
                <div className="mb-8 p-4 rounded-xl bg-canvas border border-line">
                  <div className="flex justify-between items-center mb-4 border-b border-line pb-4">
                    <div>
                      <div className="text-sm font-medium text-body">{t("Total Tunnels")}</div>
                      <div className="text-2xl font-bold text-ink">{baseTunnels + effectiveExtra}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-quiet uppercase tracking-wider">{t("Extra Tunnels")}</div>
                      <div className="text-lg font-semibold text-brand">+{effectiveExtra} ({PRICE_CURRENCY_SYMBOL}{extraCost}{t('/mo')})</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-6">
                    <div className="text-sm text-muted">{t("Total Monthly")}</div>
                    <div className="text-xl font-bold text-ink">{PRICE_CURRENCY_SYMBOL}{totalMonthly}<span className="text-sm font-normal text-quiet">{t('/mo')}</span></div>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <button
                      aria-label={t("Remove one block of tunnels")}
                      onClick={() => changePending(effectiveExtra - increment)}
                      disabled={updating || effectiveExtra <= 0}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-ink disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <MinusIcon className="w-5 h-5" />
                    </button>
                    <div className="flex-1 text-center font-mono text-ink">
                      {t("Blocks of {0}", increment)}
                    </div>
                    <button
                      aria-label={t("Add one block of tunnels")}
                      onClick={() => changePending(effectiveExtra + increment)}
                      disabled={updating}
                      className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <PlusIcon className="w-5 h-5" />
                    </button>
                  </div>

                  <div className={`text-xs mb-4 ${user?.tcpEnabled ? 'text-green-700' : 'text-quiet'}`}>
                    {user?.tcpEnabled
                      ? t("TCP tunnels enabled ✓")
                      : TCP_ENTITLEMENT_DETAIL}
                  </div>

                  {pendingExtra !== null && pendingExtra !== extraTunnels && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={handleUpdate}
                        disabled={updating}
                        className={`flex-1 py-2 text-sm font-semibold rounded-lg shadow-panel transition-all disabled:opacity-50 ${
                          currentPlanKey === 'pro' && pendingExtra === 0 
                            ? 'bg-red-600 hover:bg-red-500 shadow-red-500/20' 
                            : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
                        } text-white`}
                      >
                        {currentPlanKey === 'pro' && pendingExtra === 0 ? t("Cancel subscription") : t("Update my subscription")}
                      </button>
                      <button
                        onClick={() => setPendingExtra(null)}
                        disabled={updating}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-ink text-sm font-semibold rounded-lg transition-all disabled:opacity-50"
                      >{t("Cancel")}</button>
                    </div>
                  )}
                  {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
                </div>
              )}

              <button 
                onClick={() => handleUpgrade(p.key)}
                className={`w-full py-3 rounded-lg font-semibold transition-all ${
                  isCurrent
                    ? 'bg-canvas text-muted cursor-default border border-line'
                    : isSelected
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-panel'
                    : 'bg-canvas hover:bg-slate-100 text-ink border border-line'
                } disabled:opacity-50`}
                disabled={isCurrent || loading}
              >
                {isCurrent ? t("Current Plan") : (currentPlanKey === 'team' && p.key === 'pro' ? t("Downgrade") : t("Upgrade"))}
              </button>
            </div>
          )
        })}
      </div>

      <div className="mt-8 flex flex-col items-center">
        {user?.stripeCustomerId && (
          <button
            onClick={handleManageBilling}
            disabled={loading}
            className="px-6 py-2 bg-canvas hover:bg-slate-100 text-ink text-sm font-semibold rounded-lg border border-line transition-all disabled:opacity-50"
          >{t("Manage Billing & Subscriptions")}</button>
        )}
        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      </div>

      <div className="mt-12 text-center">
        <p className="text-quiet text-sm mb-4">{t("Need a custom enterprise plan?") + " "}<a href="#" className="text-brand hover:text-brand hover:underline">{t("Contact us")}</a>
        </p>
        <Link to="/app" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors text-sm">
          <ArrowLeftIcon className="w-4 h-4" />{t("Back to dashboard")}</Link>
      </div>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        isDangerous={confirmConfig.isDangerous}
      />

    </div>
  )
}
