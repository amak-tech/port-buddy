import { Link, type LinkProps } from 'react-router-dom'
import { language } from '../i18n'
import { isPrivatePath, languagePath, pathLanguage } from '../i18n/paths'

// Public Russian routes share the /ru/ router basename. Account routes never
// have a prefix, so crossing that boundary requires a new document.
export default function SiteLink({ to, ...props }: Omit<LinkProps, 'to'> & { to: string }) {
  if (language === 'ru' && to.startsWith('/')) {
    const account = isPrivatePath(to.split(/[?#]/)[0])
    const publicRussian = pathLanguage(location.pathname) === 'ru'
    if (account && publicRussian) {
      const url = new URL(to, location.origin)
      url.searchParams.set('lang', 'ru')
      return <a {...props} href={url.pathname + url.search + url.hash} />
    }
    if (!account && !publicRussian) {
      return <a {...props} href={languagePath(to, 'ru')} />
    }
  }
  return <Link {...props} to={to} />
}
