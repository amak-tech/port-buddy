import { t } from '../i18n'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { billingOffer, priceLabel } from '../config/plans'
import { useAuth } from './AuthContext'

// OAuth returns in the same tab, without the router state.
const RETURN_KEY = 'pb_login_from'

export function useAuthDestination() {
  const { loading, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const from = location.state?.from
  const requested = new URLSearchParams(location.search).get('from')
    || (from?.pathname && from.pathname + (from.search || ''))
    || (location.pathname === '/auth/callback' && sessionStorage.getItem(RETURN_KEY))
  const destination = typeof requested === 'string' && /^\/(?![\/\\])/.test(requested) ? requested : '/app'

  useEffect(() => {
    if (!loading && user) {
      sessionStorage.removeItem(RETURN_KEY)
      navigate(destination, { replace: true })
    }
  }, [loading, user, destination, navigate])

  const offer = destination.startsWith('/app/billing?')
    ? billingOffer(new URL(destination, window.location.origin).searchParams.get('offer'))
    : undefined
  return {
    offerMessage: offer && t("Continue to {0} at {1}/month. Review the plan before paying.", offer.name, priceLabel(offer)),
    returnQuery: destination === '/app' ? '' : '?from=' + encodeURIComponent(destination),
    rememberDestination: () => sessionStorage.setItem(RETURN_KEY, destination)
  }
}
