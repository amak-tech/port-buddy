import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { language } from '../../i18n'
import { languagePath } from '../../i18n/paths'
import { absoluteUrl, isIndexablePath, normalizePath } from '../../config/routes'
import { SITE_NAME, SITE_ORIGIN, canonicalUrl } from '../../config/site'
import { pageMetadata } from './metadata'

function setMeta(key: string, value: string) {
  const attr = key.startsWith('og:') ? 'property' : 'name'
  const meta = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`) ?? document.createElement('meta')
  meta.setAttribute(attr, key)
  meta.content = value
  if (!meta.isConnected) document.head.append(meta)
}

function setLink(url: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="alternate"][hreflang="${hreflang}"]` : 'link[rel="canonical"]'
  const link = document.head.querySelector<HTMLLinkElement>(selector) ?? document.createElement('link')
  link.rel = hreflang ? 'alternate' : 'canonical'
  if (hreflang) link.hreflang = hreflang
  link.setAttribute('href', url)
  if (!link.isConnected) document.head.append(link)
}

// Puppeteer captures this head before writing each HTML file. The same code
// keeps it current when React Router changes pages without a new document.
export default function PageHead() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = normalizePath(pathname)
    const page = isIndexablePath(path) && pageMetadata(path)
    if (!page) {
      setMeta('robots', 'noindex,nofollow')
      document.head.querySelectorAll('link[rel="canonical"], link[hreflang], meta[property^="og:"], meta[name^="twitter:"], meta[name="description"]')
        .forEach(node => node.remove())
      document.title = SITE_NAME
      return
    }

    const url = canonicalUrl(path)
    const english = absoluteUrl(SITE_ORIGIN, path)
    const image = SITE_ORIGIN + (path === '/install' ? '/og-install.png' : '/og-image.png')
    const article = path.startsWith('/docs/') || path.startsWith('/use-cases/') ||
      path.startsWith('/compare/') || path === '/ngrok-alternative' || path === '/self-hosting'

    document.title = page.title
    setLink(url)
    setLink(english, 'en')
    setLink(absoluteUrl(SITE_ORIGIN, languagePath(path, 'ru')), 'ru')
    setLink(english, 'x-default')
    const metadata = {
      robots: 'index,follow',
      description: page.description,
      'og:site_name': SITE_NAME,
      'og:locale': language === 'ru' ? 'ru_RU' : 'en_US',
      'og:type': article ? 'article' : 'website',
      'og:url': url,
      'og:title': page.title,
      'og:description': page.description,
      'og:image': image,
      'twitter:site': '@anton_liashenka',
      'twitter:creator': '@anton_liashenka',
      'twitter:card': 'summary_large_image',
      'twitter:title': page.title,
      'twitter:description': page.description,
      'twitter:image': image
    }
    for (const [key, value] of Object.entries(metadata)) setMeta(key, value)
  }, [pathname])
  return null
}
