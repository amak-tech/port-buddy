import { defineConfig, loadEnv, type Plugin } from 'vite'
import { agentAssets, documentation } from './scripts/agent-assets'
import react from '@vitejs/plugin-react'
import Prerender from '@prerenderer/rollup-plugin'
import Renderer from '@prerenderer/renderer-puppeteer'
import path from 'path'
import fs from 'fs'
import { gzipSync } from 'node:zlib'
import {
  DEFAULT_SITE_ORIGIN,
  absoluteUrl,
  prerenderRoutes,
  sitemapRoutes
} from './src/config/routes'
import { basePath, languagePath, pathLanguage } from './src/i18n/paths'
import { ANCHOR_REDIRECTS, ANCHOR_REDIRECT_SOURCE } from './src/config/docs'

const OUT_DIR = 'dist'

/**
 * The client-side shim for the anchors of the old single-page docs.
 *
 * A fragment is never sent to the server, so an old anchor link cannot be answered with a 301. This
 * runs inline in <head> — before first paint, so there is no flash of the index, and with no
 * network work of its own, so it does not hold the paint up either.
 *
 * It is injected only into the two docs indexes, and it checks the pathname again at runtime, so it
 * can never fire on a destination page and loop. An unknown hash is left completely alone.
 */
function anchorRedirectScript(route: string): string {
  const map = JSON.stringify(Object.fromEntries(Object.entries(ANCHOR_REDIRECTS)
    .map(([hash, target]) => [hash, languagePath(target, pathLanguage(route))])))
  const source = JSON.stringify(route)
  return '<script>(function(){try{var m=' + map + ';'
    + 'if(location.pathname.replace(/\\/+$/,"")!==' + source + ')return;'
    + 'var t=m[location.hash];'
    + 'if(t&&t!==location.pathname)location.replace(t)}catch(e){}})();</script>'
}

function buildSitemap(origin: string): string {
  const urls = sitemapRoutes().map((route) => {
    const lines = [`    <loc>${absoluteUrl(origin, route.path)}</loc>`]
    // Element order matters: the sitemap schema fixes it as loc, lastmod, changefreq, priority.
    if (route.changefreq) {
      lines.push(`    <changefreq>${route.changefreq}</changefreq>`)
    }
    if (route.priority !== undefined) {
      lines.push(`    <priority>${route.priority.toFixed(1)}</priority>`)
    }
    return `  <url>\n${lines.join('\n')}\n  </url>`
  })

  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + `${urls.join('\n')}\n`
    + '</urlset>\n'
}

function buildRobots(origin: string): string {
  return [
    '# Generated at build time from src/config/routes.ts — do not edit by hand.',
    'User-agent: *',
    'Allow: /',
    // Leave account pages crawlable so bots can read their noindex directive.
    'Disallow: /app$',
    'Disallow: /app/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    ''
  ].join('\n')
}

/**
 * Generates robots.txt and sitemap.xml from the route manifest so they cannot go stale, and injects
 * the search-console verification tags when their environment variables are set.
 */
function seoAssets(env: Record<string, string>, origin: string, articles: Map<string, string>): Plugin {

  return {
    name: 'portbuddy-seo-assets',
    // Both files are build artefacts, so the dev server generates them on the fly rather than
    // leaving them 404 (they used to be checked-in files under public/).
    configureServer(server) {
      const files = agentAssets(origin, articles)
      server.middlewares.use((request, response, next) => {
        const url = (request.url || '').split('?')[0]
        if (files.has(url)) {
          const type = url.endsWith('.json') ? 'application/json' : url.endsWith('.md') ? 'text/markdown' : 'text/plain'
          response.setHeader('Content-Type', type + '; charset=utf-8')
          response.end(files.get(url))
          return
        }
        if (url === '/robots.txt') {
          response.setHeader('Content-Type', 'text/plain; charset=utf-8')
          response.end(buildRobots(origin))
          return
        }
        if (url === '/sitemap.xml') {
          response.setHeader('Content-Type', 'application/xml')
          response.end(buildSitemap(origin))
          return
        }
        next()
      })
    },
    transformIndexHtml() {
      const google = (env.VITE_GOOGLE_SITE_VERIFICATION || '').trim()
      const bing = (env.VITE_BING_SITE_VERIFICATION || '').trim()
      const tags = []

      if (google) {
        tags.push({ tag: 'meta', attrs: { name: 'google-site-verification', content: google }, injectTo: 'head' as const })
      }
      if (bing) {
        tags.push({ tag: 'meta', attrs: { name: 'msvalidate.01', content: bing }, injectTo: 'head' as const })
      }
      return tags
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        // Capture the empty app shell before Puppeteer fills index.html with the homepage.
        const index = bundle['index.html']
        if (index.type !== 'asset') throw new Error('Missing HTML entry')
        const shell = index.source.toString()
          .replace('content="index,follow"', 'content="noindex,nofollow"')
          .replace(/<link rel="canonical"[^>]*>/g, '')
          .replace(/<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, '')
        this.emitFile({ type: 'asset', fileName: 'spa.html', source: shell })
      }
    },
    writeBundle(_, bundle) {
      const outDir = path.join(__dirname, OUT_DIR)
      if (articles.size !== documentation.length) throw Error('Incomplete agent documentation')
      // Spring's EncodedResourceResolver negotiates gzip only for these static resources.
      for (const file of Object.keys(bundle)) {
        if (!/\.(js|css)$/.test(file)) continue
        const asset = path.join(outDir, file)
        fs.writeFileSync(asset + '.gz', gzipSync(fs.readFileSync(asset)))
      }
      for (const [file, contents] of agentAssets(origin, articles)) {
        const destination = path.join(outDir, file)
        fs.mkdirSync(path.dirname(destination), { recursive: true })
        fs.writeFileSync(destination, contents)
      }
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), buildSitemap(origin), 'utf8')
      fs.writeFileSync(path.join(outDir, 'robots.txt'), buildRobots(origin), 'utf8')
      if (!env.VITE_CANONICAL) {
        this.warn(`VITE_CANONICAL is not set; robots.txt and sitemap.xml fell back to ${origin}`)
      }
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const articles = new Map<string, string>()
  const env = loadEnv(mode, process.cwd());
  const origin = (env.VITE_CANONICAL || '').trim().replace(/\/+$/, '') || DEFAULT_SITE_ORIGIN
  return {
    define: { __AGENT_INSTRUCTIONS__: JSON.stringify(agentAssets(origin, articles).get('/agents.md')) },
    plugins: [
      react(),
      seoAssets(env, origin, articles),
      Prerender({
        routes: prerenderRoutes(),
        renderer: new Renderer({
          maxConcurrentRoutes: 4,
          timeout: 60000,
          renderAfterDocumentEvent: 'render-event',
          // Capture the English articles while Chromium already has them open.
          async pageHandler(page, route) {
            if (!documentation.some(doc => doc.path === route)) return
            await page.waitForSelector('main h1')
            const text = await page.evaluate(() => {
              const content = document.querySelector('main')!.cloneNode(true) as HTMLElement
              content.querySelectorAll('nav,aside,button,script,svg,[hidden]').forEach(node => node.remove())
              content.style.position = 'absolute'
              content.style.left = '-10000px'
              document.body.append(content)
              const result = content.innerText
              content.remove()
              return result.trim()
            })
            if (!text) throw Error('Empty documentation at ' + route)
            articles.set(route, text)
          },
          // Never capture a visitor-specific language suggestion in the static HTML.
          async pageSetup(page) {
            await page.evaluateOnNewDocument(() => localStorage.setItem('pb_language', 'en'))
          },
        }),
        staticDir: path.join(__dirname, OUT_DIR),
        postProcess(renderedRoute) {
          const route = renderedRoute.route;
          renderedRoute.html = renderedRoute.html.replace(
            '<div id="root">',
            `<div id="root" data-prerendered-route="${route}">`
          );

          if (basePath(route) === ANCHOR_REDIRECT_SOURCE) {
            renderedRoute.html = renderedRoute.html.replace(
              '</head>',
              `  ${anchorRedirectScript(route)}\n</head>`
            );
          }
          return renderedRoute;
        }
      }),
    ],
    build: {
      minify: true,
      sourcemap: false,
    },
  }
})
