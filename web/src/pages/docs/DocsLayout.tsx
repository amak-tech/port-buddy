/*
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 */

import { t } from '../../i18n'
import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { DOCS_GROUPS, DOCS_NAV } from '../../config/docs'

export default function DocsLayout() {
  const { pathname } = useLocation()
  const current = pathname.replace(/\/+$/, '') || '/'
  return (
    <div className="container max-w-6xl grid md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)] gap-8 lg:gap-16 pt-6 md:pt-12 pb-20">
      <DocsNavigation key={current} current={current} />
      <div className="min-w-0 max-w-3xl"><Outlet /></div>
    </div>
  )
}

function DocsNavigation({ current }: { current: string }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const topics = useRef<HTMLDivElement>(null)
  const words = query.toLowerCase().trim().split(/\s+/)
  const results = DOCS_NAV.filter(entry => {
    const terms = [entry.label, entry.title, entry.summary, entry.path].join(' ').toLowerCase()
    return words.every(word => terms.includes(word))
  })

  // Keep the current topic in view without scrolling the article or hiding search.
  useEffect(() => {
    const list = topics.current
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (list && active && !query) {
      list.scrollTop = active.offsetTop - list.clientHeight / 2
    } else if (list) {
      list.scrollTop = 0
    }
  }, [current, open, query])

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        search.current?.focus()
        search.current?.select()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <aside>
      <nav className="md:sticky md:top-24 md:pr-3" aria-label={t("Documentation")}>
        <div className="flex gap-2">
          <label className="flex flex-1 min-w-0 items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-muted focus-within:border-brand">
            <MagnifyingGlassIcon className="w-5 h-5 shrink-0" />
            <input type="search" ref={search} value={query} placeholder={t("Find a topic")} aria-label={t("Find a topic")}
              aria-keyshortcuts="Control+k Meta+k" className="min-w-0 w-full md:text-sm outline-none"
              onChange={e => { setOpen(true); setQuery(e.target.value) }}
              onKeyDown={e => {
                if (e.key === 'Escape') { setQuery(''); setOpen(false) }
              }} />
            <kbd className="hidden lg:block text-xs whitespace-nowrap" title={t("Ctrl K or Command K")}>⌘ K</kbd>
          </label>
          <button type="button" aria-expanded={open} aria-controls="topics"
            onClick={() => setOpen(!open)} className="md:hidden btn text-sm">{t("Topics") + " "}<ChevronDownIcon className="w-4 h-4" />
          </button>
        </div>
        <div id="topics" ref={topics} className={`relative mt-6 space-y-6 max-h-[55vh] md:max-h-[calc(100vh-12rem)] overflow-y-auto overscroll-contain pr-1 ${open ? '' : 'hidden md:block'}`}>
          {!results.length && <p role="status" className="text-sm text-muted">{t("No matching topics.")}</p>}
          {DOCS_GROUPS.map(group => {
            const entries = results.filter(entry => entry.group === group.id)
            return entries.length ? (
              <div key={group.id}>
                <h2 className="text-xs font-semibold text-quiet uppercase tracking-wider mb-2 px-2">{group.label}</h2>
                <ul className="space-y-1">
                  {entries.map(entry => (
                    <li key={entry.path}>
                      <Link to={entry.path} aria-current={current === entry.path ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                        className="block px-2.5 py-2 text-sm rounded-lg text-muted hover:text-ink hover:bg-canvas aria-[current=page]:text-brand aria-[current=page]:bg-indigo-50 aria-[current=page]:font-medium">
                        {entry.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null
          })}
        </div>
      </nav>
    </aside>
  )
}
