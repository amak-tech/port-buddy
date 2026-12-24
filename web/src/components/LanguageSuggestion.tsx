import { useEffect, useState } from 'react'
import { GlobeAltIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useLocation } from 'react-router-dom'
import { language, preferredLanguage, rememberLanguage } from '../i18n'
import { languagePath } from '../i18n/paths'
import { isIndexablePath } from '../config/routes'

export default function LanguageSuggestion() {
  const { pathname, search, hash } = useLocation()
  const [show, setShow] = useState(false)
  useEffect(() => {
    setShow(language === 'en' && preferredLanguage() === 'ru')
  }, [])
  if (!show || !isIndexablePath(pathname)) return null

  return (
    <aside lang="ru" className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 z-40 flex items-center gap-2 rounded-2xl border border-line bg-white p-2 pl-4 shadow-panel">
      <GlobeAltIcon className="h-5 w-5 text-brand shrink-0" />
      <a href={languagePath(pathname, 'ru') + search + hash}
        onClick={() => rememberLanguage('ru')}
        className="flex-1 py-2 text-sm font-medium text-brand hover:underline">
        Перейти на русский
      </a>
      <button type="button" aria-label="Остаться на английском"
        onClick={() => { rememberLanguage('en'); setShow(false) }}
        className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink">
        <XMarkIcon className="h-5 w-5" />
      </button>
    </aside>
  )
}
