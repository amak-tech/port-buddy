import { isPrivatePath, languagePath, pathLanguage, type Language } from './paths'
export { languages, type Language } from './paths'

type Catalog = typeof import('./ru.json')
type Message = keyof Catalog
const preference = 'pb_language'

// Vite imports the route manifest in Node. Only the browser loads a catalog.
export let language: Language = 'en'
let messages: Catalog | undefined

export function rememberLanguage(next: Language) {
  try {
    localStorage.setItem(preference, next)
    return true
  } catch {
    return false
  }
}

export function preferredLanguage(): Language {
  try {
    const stored = localStorage.getItem(preference)
    if (stored === 'ru' || stored === 'en') return stored
  } catch { /* Storage may be blocked. */ }
  const locales = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const locale of locales) {
    const code = locale?.toLowerCase().split('-')[0]
    if (code === 'en' || code === 'ru') return code
  }
  return 'en'
}

// Public HTML always matches its URL. Private pages share one route per screen.
export async function loadLanguage() {
  const url = new URL(location.href)
  const requested = url.searchParams.get('lang')
  const account = isPrivatePath(url.pathname)
  let selected = pathLanguage(url.pathname)
  if (account) {
    if (requested === 'ru' || requested === 'en') {
      selected = requested
      rememberLanguage(selected)
    } else {
      selected = preferredLanguage()
    }
  } else if (selected === 'en') {
    // Preserve explicit language links shared before /ru/ URLs existed.
    if (requested === 'ru') {
      chooseLanguage('ru')
      return false
    }
    if (requested === 'en') rememberLanguage('en')
  }
  if (selected === 'ru') {
    try {
      messages = (await import('./ru.json')).default
      language = 'ru'
    } catch (error) {
      console.error('Could not load language pack', error)
      // Keep the static Russian document usable if the translation chunk fails.
      if (!account && document.getElementById('root')?.hasChildNodes()) return false
    }
  }
  document.documentElement.lang = language
  return true
}

export function chooseLanguage(next: Language) {
  const url = new URL(location.href)
  const saved = rememberLanguage(next)
  url.searchParams.delete('lang')
  if (!isPrivatePath(url.pathname)) {
    url.pathname = languagePath(url.pathname, next)
    location.replace(url)
    return
  }
  if (!saved) url.searchParams.set('lang', next)
  history.replaceState(history.state, '', url)
  location.reload()
}

export function t(key: Message, ...args: (string | number)[]): string {
  const text = messages?.[key] ?? key
  return args.length ? text.replace(/\{(\d+)\}/g, (_, index) => String(args[Number(index)])) : text
}

function lookup(value: string): string | undefined {
  if (messages && Object.prototype.hasOwnProperty.call(messages, value)) {
    return messages[value as Message]
  }
}

export function statusLabel(status: string) {
  const name = status.replace(/_/g, ' ')
  return lookup(name) ?? name
}

// Keep server messages intact in English. In Russian, unknown errors use the
// translated operation-specific fallback rather than displaying a raw payload.
export function requestError(error: { message?: string, status?: number }, fallback: string) {
  const message = error.message || ''
  if (language === 'en') return message || fallback
  if (error.status === 403) return t('Forbidden')
  if (error.status === 429) return t('Too many requests')
  if (error.status === 401) return t('Invalid credentials')
  const cname = /^CNAME verification failed\. Please ensure (\S+) points to (\S+)$/.exec(message)
  if (cname) return t('CNAME verification failed. Please ensure {0} points to {1}', cname[1], cname[2])
  const domain = /^Subdomain (\S+) is already taken$/.exec(message)
  if (domain) return t('Subdomain {0} is already taken', domain[1])
  if (/^Reservation with name .*already exists/.test(message)) return t('This name is already taken. Please choose a different name.')
  return lookup(message) ?? fallback
}
