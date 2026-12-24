import { ChevronDownIcon, GlobeAltIcon } from '@heroicons/react/24/outline'
import { chooseLanguage, language, languages, t, type Language } from '../i18n'

export default function LanguagePicker() {
  return (
    <label className="language-picker relative inline-flex items-center gap-1 rounded-lg text-sm text-body font-medium hover:bg-canvas hover:text-brand focus-within:ring-2 focus-within:ring-brand">
      <GlobeAltIcon className="w-[18px] h-[18px]" />
      <span aria-hidden="true">{language.toUpperCase()}</span>
      <ChevronDownIcon className="w-3 h-3" strokeWidth={2} />
      <select className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        aria-label={t('Language')} value={language} onChange={e => chooseLanguage(e.target.value as Language)}>
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} lang={code} value={code}>{name}</option>
        ))}
      </select>
    </label>
  )
}
