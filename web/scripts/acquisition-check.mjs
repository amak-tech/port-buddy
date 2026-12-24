// Run against a local gateway serving the production build. No live auth or payments.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import puppeteer from 'puppeteer'

const catalog = JSON.parse(readFileSync(new URL('../src/i18n/ru.json', import.meta.url), 'utf8'))
const placeholders = text => (text.match(/\{\d+\}/g) || []).sort()
for (const [source, translation] of Object.entries(catalog)) {
  assert.ok(translation.trim(), source)
  assert.deepEqual(placeholders(translation), placeholders(source), source)
}

const origin = process.argv[2] || 'http://127.0.0.1:19454'
assert.equal(new URL(origin).hostname, '127.0.0.1')
const browser = await puppeteer.launch({ headless: true })
try {
  const page = await browser.newPage()
  // Prerendered controls are visible before React has attached their event handlers.
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('render-event', () => { window.appReady = true }, { once: true })
  })
  let localeScript
  const setBrowserLanguages = async (languages, primary = languages[0]) => {
    if (localeScript) await page.removeScriptToEvaluateOnNewDocument(localeScript.identifier)
    localeScript = await page.evaluateOnNewDocument((languages, primary) => {
      Object.defineProperty(navigator, 'languages', { value: languages })
      Object.defineProperty(navigator, 'language', { value: primary })
    }, languages, primary)
  }
  await setBrowserLanguages(['en-US', 'ru'])
  const errors = []
  page.on('pageerror', error => errors.push(page.url() + " " + error.message))
  await page.setRequestInterception(true)
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.origin !== origin) return request.abort()
    if (url.pathname === '/api/users/me/accounts') {
      return request.respond({ contentType: 'application/json', body: '[]' })
    }
    if (url.pathname === '/oauth2/authorization/google') {
      return request.respond({ status: 302, headers: { location: origin + '/auth/callback#token=local.eyJ1aWQiOiJ0ZXN0In0.test' } })
    }
    if (url.pathname === '/api/users/me/details') {
      return request.respond({ contentType: 'application/json', body: JSON.stringify({
        user: { id: 'test', roles: ['ACCOUNT_ADMIN'], email: 'test@example.org' },
        account: { plan: 'PRO', baseTunnels: 1, extraTunnels: 0, tcpEnabled: false }
      }) })
    }
    if (request.method() !== 'GET' || url.pathname.startsWith('/api/')) {
      errors.push('Unexpected request ' + url.pathname)
      return request.abort()
    }
    return request.continue()
  })
  const visit = async path => {
    const response = await page.goto(origin + path, { waitUntil: 'load' })
    assert.equal(response.status(), 200)
    return response
  }
  const visitInteractive = async path => {
    await visit(path)
    await page.waitForFunction(() => window.appReady)
  }
  const hasEvent = name => page.evaluate(event => window.dataLayer.some(args =>
    args[0] === 'event' && args[1] === event), name)
  const fits = async () => assert.equal(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth), true, page.url())

  for (const path of ['/login', '/register', '/forgot-password', '/reset-password']) {
    const response = await visit(path)
    assert.equal(response.headers()['x-robots-tag'], 'noindex')
    assert.doesNotMatch(await response.text(), /data-prerendered-route/)
  }

  for (const file of ['/agents.md', '/skills/portbuddy-tunnel/SKILL.md']) {
    const response = await fetch(origin + file)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/markdown/)
    assert.match(await response.text(), /portbuddy auth status --json/)
  }
  for (const path of ['/agents', '/ru/agents']) {
    for (const width of [360, 1024, 1366]) {
      await page.setViewport({ width, height: 850 })
      await visitInteractive(path)
      await fits()
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async value => { window.copied = value } }
      }))
      const copy = 'article header button'
      const label = await page.$eval(copy, button => button.textContent)
      await page.click(copy)
      await page.waitForFunction((selector, before) => document.querySelector(selector).textContent !== before,
        {}, copy, label)
      assert.equal(await page.evaluate(() => window.copied), await (await fetch(origin + '/agents.md')).text())
    }
  }

  for (const width of [360, 1366]) {
    await page.setViewport({ width, height: 850 })
    const response = await visit('/')
    assert.equal(response.headers()['x-robots-tag'], undefined)
    const asset = await page.$eval('script[type="module"]', script => script.src)
    assert.equal(new URL(asset).origin, origin)
    const compressed = await fetch(asset, { headers: { 'Accept-Encoding': 'gzip' } })
    assert.equal(compressed.headers.get('content-encoding'), 'gzip')
    assert.match(compressed.headers.get('cache-control'), /immutable/)
    assert.equal((await compressed.text()).length > 0, true)
    await page.click('[aria-label="Tunnel examples"] button:last-child')
    await page.waitForSelector('[aria-label="Tunnel examples"] button:last-child[aria-pressed="true"]')
    assert.ok(await hasEvent('select_example'))
    const port = 'input[aria-label="Local port"]'
    await page.focus(port)
    await page.keyboard.type('65536')
    await page.waitForSelector('.playground [role="alert"]')
    await page.keyboard.press('Backspace')
    await page.waitForSelector('.playground pre')
    assert.equal(await page.$eval('.playground pre', el => el.innerText), 'portbuddy tcp 6553')
    await page.click('#pricing summary')
    await fits()
    await visit('/docs')
    await page.type('input[aria-label="Find a topic"]', 'custom domain')
    await page.click('#topics a[href="/docs/custom-domains"]')
    await page.waitForFunction(() => location.pathname === '/docs/custom-domains')
    await fits()
    await visit('/install')
    await page.waitForFunction(() => window.dataLayer.some(args => args[1] === 'install_page_view'))
    for (const button of await page.$$('[aria-label="Platform"] button')) {
      await button.click()
      await fits()
      const content = await page.evaluate(() => document.body.innerText)
      assert.doesNotMatch(content, /tcp 5432/)
      assert.match(content, /portbuddy 3000/)
    }
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: {writeText: async () => {}}}))
    await page.click('section:not([hidden]) button[aria-label="Copy to clipboard"]')
    assert.ok(await hasEvent('install_command_copy'))
  }

  // Every resource should be discoverable without JS and independently served by the gateway.
  const home = await visit('/')
  const links = [...new Set([...((await home.text()).matchAll(/href="(\/(?:pricing|self-hosting|ngrok-alternative|use-cases\/[^"]+|compare\/[^"]+))"/g))].map(match => match[1]))]
  assert.ok(links.length >= 10, 'Missing homepage links to resources')
  const paths = [...links, '/docs/guides/minecraft-server', '/docs/guides/hytale-server',
    '/docs/run-as-a-service', '/docs/authentication']
  await page.setViewport({ width: 360, height: 800 })
  for (const path of paths) {
    const response = await visit(path)
    const html = await response.text()
    assert.ok(html.includes('data-prerendered-route="' + path + '"'), path)
    assert.equal(response.headers()['x-robots-tag'], undefined)
    await page.waitForSelector('h1')
    await fits()
    assert.equal(await page.$$eval('h1', items => items.length), 1)
    assert.equal(await page.$eval('link[rel="canonical"]', link => new URL(link.href).pathname), path)
  }
  for (const prefix of ['/compare/', '/use-cases/']) {
    assert.equal((await fetch(origin + prefix + 'unknown')).status, 404)
  }
  await visit('/use-cases/webhook-testing')
  await page.click('a[href="/use-cases/stripe-webhooks"]')
  await page.waitForFunction(() => document.title.includes('Stripe'))
  assert.equal(await page.$eval('meta[property="og:url"]', meta => new URL(meta.content).pathname), '/use-cases/stripe-webhooks')

  for (const offer of ['developer', 'team']) {
    await page.evaluate(() => localStorage.clear())
    await visit('/')
    await page.click('#pricing a[href*="' + offer + '"]')
    await page.waitForSelector('a[href^="/login?from="]')
    assert.ok(await hasEvent('select_plan'))
    assert.match(await page.evaluate(() => document.body.innerText), /Review the plan before paying/)
    await page.click('a[href^="/login?from="]')
    await page.waitForFunction(() => location.pathname === '/login')
    assert.equal(new URL(page.url()).searchParams.get('from'), '/app/billing?offer=' + offer)
    if (offer === 'team') {
      await page.click('button[aria-label="Sign in with Google"]')
    } else {
      await page.evaluate(() => localStorage.setItem('pb_token', 'local.' + btoa('{"uid":"test"}') + '.test'))
      await page.reload()
    }
    await page.waitForFunction(() => document.body.innerText.includes('Total Monthly'))
    assert.equal(page.url(), origin + '/app/billing?offer=' + offer)
    const text = await page.evaluate(() => document.body.innerText)
    if (offer === 'developer') assert.match(text, /\+5 \(\$5\/mo\)/)
    else assert.match(text, /You selected Team/)
  }
  // Check the actual HTML delivered by the gateway before running any client code.
  const sitemap = await (await fetch(origin + '/sitemap.xml')).text()
  const publicPaths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  assert.ok(publicPaths.includes('/ru/'))
  for (const path of publicPaths) {
    const res = await fetch(origin + path, { redirect: 'manual' })
    assert.equal(res.status, 200, path)
    assert.equal(res.headers.get('x-robots-tag'), null, path)
    const html = await res.text()
    assert.ok(html.includes('data-prerendered-route="' + path + '"'), path)
    assert.ok(html.includes('<html lang="' + (path.startsWith('/ru/') ? 'ru' : 'en') + '"'), path)
  }
  for (const path of ['/ru/login', '/ru/app', '/ru/docs/unknown', '/ru/use-cases/unknown',
    '/docs/guides/unknown', '/ru/docs/guides/unknown']) {
    assert.equal((await fetch(origin + path)).status, 404, path)
  }

  const switchLanguage = async (language, expectedUrl = page.url()) => {
    const selector = '.language-picker select'
    await page.waitForSelector(selector)
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.select(selector, language)
    ])
    await page.waitForFunction(lang => document.documentElement.lang === lang &&
      document.querySelector('.language-picker select')?.value === lang, {}, language)
    assert.equal(page.url(), expectedUrl)
  }
  await switchLanguage('ru')
  await page.waitForFunction(() => document.body.innerText.includes('Итого в месяц'))
  await fits()
  await page.evaluate(() => localStorage.removeItem('pb_token'))
  await visit('/')
  await page.waitForSelector('aside[lang="ru"] a')
  assert.equal(page.url(), origin + '/')
  await Promise.all([page.waitForNavigation(), page.click('aside[lang="ru"] a')])
  assert.equal(page.url(), origin + '/ru/')
  await page.waitForSelector('select[aria-label="Язык"]')
  await page.click('.demo-tabs button:last-child')
  await page.waitForFunction(() => document.querySelector('.hero')?.innerText.includes('portbuddy tcp 5432'))
  await page.click('footer a[href="/ru/docs"]')
  await page.waitForSelector('input[aria-label="Поиск по темам"]')
  assert.equal(await page.$eval('link[rel="canonical"]', el => new URL(el.href).pathname), '/ru/docs')
  assert.equal(await page.$eval('link[hreflang="en"]', el => new URL(el.href).pathname), '/docs')
  await visit('/ru/pricing?source=test#pricing')
  await switchLanguage('en', origin + '/pricing?source=test#pricing')
  await switchLanguage('ru', origin + '/ru/pricing?source=test#pricing')
  await page.click('a[href^="/register?from="]')
  await page.waitForSelector('a[href^="/login?from="]')
  assert.equal(new URL(page.url()).pathname, '/register')
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'ru')
  await visit('/login?from=%2Fapp%2Fbilling')
  await page.waitForFunction(() => document.body.innerText.includes('С возвращением!'))
  await switchLanguage('en')
  await page.waitForSelector('button[aria-label="Sign in with Google"]')
  await visit('/?lang=ru')
  await page.waitForSelector('select[aria-label="Язык"]')
  await visit('/register')
  await page.waitForSelector('select[aria-label="Язык"]')
  await switchLanguage('en')

  // Try the mobile topic finder, in-app code splitting and direct guide hydration.
  for (const [prefix, query] of [['', 'github webhook'], ['/ru', 'github вебхук']]) {
    await visitInteractive(prefix + '/docs')
    await page.type('input[type="search"]', query)
    const target = prefix + '/docs/guides/github-webhook'
    await page.click('#topics a[href="' + target + '"]')
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent.includes('GitHub'))
    assert.equal(new URL(page.url()).pathname, target)
    await fits()
    await page.click('a[rel="next"]')
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent.includes('GitLab'))
    assert.equal(await page.$eval('link[rel="canonical"]', link => new URL(link.href).pathname),
      prefix + '/docs/guides/gitlab-webhook')
    await visitInteractive(prefix + '/docs/guides/n8n-webhook')
    await page.type('input[type="search"]', 'n8n')
    await page.waitForSelector('#topics a[aria-current="page"]', { visible: true })
    assert.equal(await page.$$eval('#topics a', items => items.length), 1)
    assert.ok(await page.evaluate(() => document.body.innerText.includes('portbuddy --no-request-log 8787')))
    await fits()

    await visit(prefix + '/docs/tcp-tunnels')
    const postgres = prefix + '/docs/guides/postgresql-ssh'
    const links = await page.$$eval('#tcp-guides a', items => items.map(item => item.pathname))
    assert.ok(links.length >= 17 && links.every(path => path.startsWith(prefix + '/docs/guides/')))
    assert.equal(new Set(links).size, links.length)
    await page.click('#tcp-guides a[href="' + postgres + '"]')
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent.includes('PostgreSQL'))
    assert.equal(await page.$eval('link[rel="canonical"]', link => new URL(link.href).pathname), postgres)
    const article = await page.$eval('main', el => el.innerText)
    assert.match(article, /portbuddy tcp 22/)
    assert.match(article, /-L 127\.0\.0\.1:15432:127\.0\.0\.1:5432/)
    assert.match(article, /sslmode=verify-full/)
    assert.doesNotMatch(article, /--no-request-log|https:\/\/tunnel\.example/)
    await fits()
  }

  // Manual selection wins even in a Russian browser.
  await setBrowserLanguages(['ru-RU', 'en'])
  await visit('/login')
  await page.waitForSelector('button[aria-label="Sign in with Google"]')
  await page.evaluate(() => localStorage.removeItem('pb_language'))
  for (const [languages, expected, primary] of [
    [['ru-RU', 'en'], 'ru'],
    [['de', 'en-GB', 'ru'], 'en'],
    [['fr', 'ru-BY', 'en'], 'ru'],
    [['es', 'de'], 'en'],
    [[], 'ru', 'ru'],
    [[], 'en']
  ]) {
    await setBrowserLanguages(languages, primary)
    await visit('/login')
    await page.waitForSelector('.language-picker select')
    assert.equal(await page.evaluate(() => document.documentElement.lang), expected)
    assert.equal(await page.$eval('.language-picker select', el => el.value), expected)
    assert.equal(await page.evaluate(() => localStorage.getItem('pb_language')), null)
  }
  // Public pages must still load in the browser language when storage is blocked.
  await setBrowserLanguages(['ru-RU'])
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError') }
    })
  })
  await visit('/')
  await page.waitForSelector('aside[lang="ru"] a[href="/ru/"]')
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en')
  await visit('/ru/')
  await page.waitForSelector('select[aria-label="Язык"]')
  await visit('/login?lang=en')
  await page.waitForSelector('button[aria-label="Sign in with Google"]')
  assert.deepEqual(errors, [])
  console.log('Acquisition checks passed')
} finally {
  await browser.close()
}
