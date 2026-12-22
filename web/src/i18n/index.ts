type Catalog = typeof import('./ru.json')
type Message = keyof Catalog
export const languages = { en: 'English', ru: 'Русский' } as const
export type Language = keyof typeof languages
const preference = 'pb_language'

// Vite also imports the content manifests in Node. The prerendered site is English.
export let language: Language = 'en'
let messages: Catalog | undefined

// The manifests and JSON-LD are constructed at module initialization.
// Load the catalog before importing them, without shipping it to English readers.
export async function loadLanguage() {
  if (document.documentElement.lang === 'ru') {
    try {
      messages = (await import('./ru.json')).default
      language = 'ru'
    } catch (error) {
      console.error('Could not load language pack', error)
    }
  }
  document.documentElement.lang = language
}

export function chooseLanguage(next: Language) {
  if (next === language) return
  const url = new URL(location.href)
  try {
    localStorage.setItem(preference, next)
    url.searchParams.delete('lang')
  } catch {
    // Storage can be blocked in private browsing.
    url.searchParams.set('lang', next)
  }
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
