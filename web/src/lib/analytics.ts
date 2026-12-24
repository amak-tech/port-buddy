// Only send fixed labels. Never attach commands, tokens, account data or tunnel URLs.
type Events = {
  agent_copy: { item: 'instructions' | 'skill' }
  install_page_view: { platform: string }
  install_command_copy: { platform: string }
  cli_download_click: { platform: string }
  select_plan: { offer: string }
  select_example: { example: string }
  sign_up: { method: 'email' }
  checkout_started: { offer: 'team' | 'extra_tunnels' }
}

export function track<T extends keyof Events>(event: T, parameters: Events[T]) {
  const { gtag } = window as Window & { gtag?: (...args: unknown[]) => void }
  try {
    gtag?.('event', event, {
      ...parameters,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer.split(/[?#]/)[0]
    })
  } catch {
    // A blocked analytics script must never interrupt sign-in or checkout.
  }
}
