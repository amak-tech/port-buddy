// Pure URL helpers shared with the sitemap generator. Do not import translated
// content here: the language must be selected before those modules initialize.
export const languages = { en: 'English', ru: 'Русский' } as const
export type Language = keyof typeof languages

export function pathLanguage(path: string): Language {
  return path === '/ru' || path.startsWith('/ru/') ? 'ru' : 'en'
}

export function basePath(path: string): string {
  return pathLanguage(path) === 'ru' ? path.slice(3) || '/' : path
}

export function languagePath(path: string, lang: Language): string {
  return (lang === 'ru' ? '/ru' : '') + basePath(path)
}

const privatePrefixes = ['/app', '/login', '/register', '/forgot-password', '/reset-password',
  '/auth', '/accept-invite', '/passcode']

export function isPrivatePath(path: string): boolean {
  return privatePrefixes.some(prefix => path === prefix || path.startsWith(prefix + '/'))
}
