import { t } from '../../i18n'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { comparisons, resources, useCases, type ResourceId } from '../../config/resources'
import { GITHUB_URL, canonicalUrl } from '../../config/site'
import { breadcrumbListSchema, softwareApplicationSchema } from '../../lib/seo/schemas'
import JsonLd from '../../lib/seo/JsonLd'
import CodeBlock from '../../components/CodeBlock'
import PlanComparison from '../../components/PlanComparison'
import { comparisonsContent } from './comparisons'
import { setupContent } from './setup'
import { webhookContent } from './webhooks'

export type Article = {
  intro: string
  command?: string
  table?: { columns: [string, string, string], rows: [string, string, string][] }
  sections: { title: string, text: string, code?: string, after?: string }[]
  sources?: [string, string][]
  related: [string, string][]
}

const articles: Record<ResourceId, Article> = { ...comparisonsContent, ...setupContent, ...webhookContent }

export function ResourceLinks({ ids }: { ids: ResourceId[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {ids.map(id => (
        <Link key={id} to={resources[id].path}
          className="flex items-center gap-2 border border-indigo-400/20 bg-indigo-400/5 hover:bg-indigo-400/15 rounded-lg px-4 py-3 text-sm text-brand">
          {resources[id].label}<ArrowRightIcon className="w-4 h-4" />
        </Link>
      ))}
    </div>
  )
}

// Vite supplies the static head. Keep it in sync when React handles the navigation.
function usePageHead(id: ResourceId) {
  useEffect(() => {
    const { title, description, path } = resources[id]
    const previous = document.title
    document.title = title
    const restore = Object.entries({
      'name="description"': description,
      'property="og:description"': description,
      'name="twitter:description"': description,
      'property="og:title"': title,
      'name="twitter:title"': title,
      'property="og:url"': canonicalUrl(path),
      'property="og:type"': id === 'pricing' ? 'website' : 'article'
    }).map(([selector, value]) => {
      const meta = document.head.querySelector<HTMLMetaElement>(`meta[${selector}]`)
      if (!meta) return
      const original = meta.content
      meta.content = value
      return () => { meta.content = original }
    })
    return () => {
      document.title = previous
      restore.forEach(reset => reset?.())
    }
  }, [id])
}

function Comparison({ table }: { table: NonNullable<Article['table']> }) {
  return (
    <div className="my-10 overflow-hidden border border-line rounded-2xl">
      <table className="table-fixed w-full text-left text-xs sm:text-base">
        <caption className="sr-only">{table.columns.join(' · ')}</caption>
        <thead className="bg-white text-brand">
          <tr>{table.columns.map(col => <th key={col} scope="col" className="p-2 sm:p-5 break-words">{col}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map(([key, left, right]) => (
            <tr key={key} className="border-t border-line align-top">
              <th scope="row" className="p-2 sm:p-5 font-medium text-ink break-words">{key}</th>
              <td className="p-2 sm:p-5 text-body break-words">{left}</td>
              <td className="p-2 sm:p-5 text-body bg-indigo-400/5 break-words">{right}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ResourcePage({ id }: { id: ResourceId }) {
  usePageHead(id)
  const page = resources[id]
  const article = articles[id]
  const pricing = id === 'pricing'
  const comparison = comparisons.includes(id)
  const trail = [{ name: t("Home"), path: '/' }, { name: page.label, path: page.path }]
  const otherLinks = comparison || pricing ? comparisons : useCases
  const schemas = [breadcrumbListSchema(trail)]
  if (pricing) schemas.push(softwareApplicationSchema(article.intro))
  return (
    <article className="container py-12 md:py-20 [overflow-wrap:anywhere]">
      <JsonLd data={schemas} />
      <header className={pricing ? 'text-center max-w-3xl mx-auto' : 'max-w-4xl mx-auto'}>
        <nav aria-label={t("Breadcrumb")} className="mb-8 text-sm text-muted">
          <Link to="/" className="hover:text-ink">{t("Home")}</Link><span className="mx-3">/</span>{page.label}
        </nav>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-ink mb-6">{page.heading}</h1>
        <p className="text-body text-lg leading-relaxed">{article.intro}</p>
        {article.command && <div className="mt-6"><CodeBlock code={article.command} /></div>}
        {!pricing && (
          <div className="mt-7 flex flex-wrap items-center gap-5">
            {id === 'hosting'
              ? <a className="btn btn-primary" href={GITHUB_URL}>{t("View the source")}</a>
              : <Link className="btn btn-primary" to="/install">{t("Install the CLI")}</Link>}
            <Link to="/pricing" className="text-brand hover:underline">{t("Compare plans →")}</Link>
          </div>
        )}
      </header>
      {pricing && <PlanComparison />}
      <div className="max-w-4xl mx-auto">
        {article.table && <Comparison table={article.table} />}
        {article.sections.map(section => (
          <section key={section.title} className="mt-10 space-y-4 text-body leading-7">
            <h2 className="text-2xl font-bold text-ink">{section.title}</h2>
            <p>{section.text}</p>
            {section.code && <CodeBlock code={section.code} />}
            {section.after && <p>{section.after}</p>}
          </section>
        ))}
        {article.sources && (
          <aside className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-muted">
            {comparison && <span>{t("Compared on December 22, 2026")}</span>}
            {article.sources.map(([label, url]) => <a key={url} href={url} className="underline hover:text-ink">{label}</a>)}
          </aside>
        )}
        <nav aria-label={t("Related resources")} className="mt-12 border-t border-line pt-8 space-y-5">
          <h2 className="font-bold text-xl text-ink">{t("Next steps")}</h2>
          <div className="flex gap-5 flex-wrap text-brand">
            {article.related.map(([label, path]) => <Link key={path} to={path} className="hover:underline">{label}</Link>)}
          </div>
          <ResourceLinks ids={otherLinks.filter(key => key !== id &&
            !article.related.some(([, path]) => path === resources[key].path))} />
        </nav>
      </div>
    </article>
  )
}
