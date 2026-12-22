// Browser regression checks with isolated API responses. Never contacts Stripe or a live account.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer'

const base = process.argv[2] || 'http://127.0.0.1:19454'
assert.equal(new URL(base).hostname, '127.0.0.1')
const browser = await puppeteer.launch()
const createdAt = '2026-12-20T09:21:00Z'
const accountId = '8bdd9ee4-37b9-4d95-ae42-171857c74b55'
const name = 'Длинное название рабочего пространства'
const email = 'demo-team-testing-with-long-address@example.test'
const user = { id: 'test', firstName: 'Александр', lastName: 'Ковалёв', roles: ['ADMIN', 'ACCOUNT_ADMIN'], email }
const account = { accountId, name, plan: 'TEAM', baseTunnels: 10, extraTunnels: 5, activeTunnels: 7, createdAt, subscriptionStatus: 'past_due', tcpEnabled: true }
const url = 'https://preview-development-version-for-testing.example.test'
const tunnel = { id: 't1', type: 'HTTP', status: 'CONNECTED', publicUrl: url, publicAddress: url, local: 'localhost:3000',
  localAddress: 'localhost:3000', accountId, userId: '1', userName: 'Demo', lastActivity: createdAt, lastHeartbeatAt: createdAt }
const fixtures = {
  '/api/users/me/details': { user, account },
  '/api/users/me/accounts': [],
  '/api/tunnels': { content: [tunnel], number: 0, totalPages: 1 },
  '/api/tokens': [{ id: 'test', label: 'dev-test'.repeat(10), createdAt, lastUsedAt: createdAt }],
  '/api/ports': [{ id: 'port', publicHost: 'test-host-for-port-buddy.example.test', publicPort: 43452, region: 'EU', name, createdAt }],
  '/api/domains': [{ id: 'd1', subdomain: 'test-preview', domain: 'example.test', customDomain: 'testing.example.test', createdAt }],
  '/api/team/members': [{ ...user, id: 'other', joinedAt: createdAt }],
  '/api/team/invitations': [{ id: '1', email, invitedBy: email, expiresAt: createdAt }],
  '/api/admin/stats': { totalUsers: 420, totalAccounts: 398, activeTunnels: 22 },
  '/api/admin/stats/daily': Array.from({ length: 30 }, (_, i) => ({
    date: '2026-11-' + String(30 - i).padStart(2, '0'), newUsersCount: 3 + i % 4, tunnelsCount: 15 + i % 9,
    paymentEvents: i % 3, failedPayments: i % 2
  })),
  '/api/admin/accounts': Array.from({ length: 22 }, (_, i) => ({ ...account, accountId: accountId + i, blocked: i === 1 })),
  '/api/admin/users': [{ id: 'u1', accountId, accountName: name, name: 'Demo', email, createdAt, activeTunnels: 3 }],
  '/api/admin/tunnels': [tunnel],
  '/api/admin/payments': [true, false].map((succeeded, i) => ({
    eventId: 'evt_' + i, createdAt, succeeded, invoiceId: 'in_test456789101112131415', accountName: name, accountId,
    amount: 1250, currency: 'USD', attempt: 2 - i, notification: 'sent'
  }))
}

try {
  const page = await browser.newPage()
  page.setDefaultTimeout(6500)
  const errors = []
  let actions = 0
  page.on('pageerror', e => errors.push(e.message))
  await page.setRequestInterception(true)
  page.on('request', request => {
    const { pathname, origin } = new URL(request.url())
    if (!pathname.startsWith('/api/')) return origin === base ? request.continue() : request.abort()
    if (pathname === '/api/admin/tunnels/t1/close' && request.method() === 'POST') {
      actions++
      return request.respond({ status: 204 })
    }
    if (!(pathname in fixtures) || request.method() !== 'GET') {
      errors.push('Unexpected request ' + pathname)
      return request.abort()
    }
    return request.respond({ contentType: 'application/json', body: JSON.stringify(fixtures[pathname]) })
  })
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('pb_token', 'local.' + btoa(JSON.stringify({ uid: 'test', aid: 'admin-account' })) + '.fixture')
  })
  async function visit(path) {
    await page.goto(base + '/app' + path)
    await page.waitForSelector('.workspace-body > div:not(.animate-pulse)')
    await page.waitForFunction(() => document.querySelector('.workspace h1')?.textContent)
    await page.evaluate(() => document.fonts.ready)
    if (user.roles.includes('ADMIN') && path.startsWith('/admin')) await page.waitForSelector('.admin-grid')
    await new Promise(resolve => setTimeout(resolve, 120))
  }
  async function fits(path) {
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('body, .workspace-body, .workspace-body .overflow-x-auto, dialog[open]')]
        .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => [el.className, el.clientWidth, el.scrollWidth]))
    if (overflow.length) errors.push([path, page.viewport().width, overflow])
  }
  for (const lang of ['ru', 'en']) {
    await page.goto(base + '/')
    await page.evaluate(l => localStorage.setItem('pb_language', l), lang)
    for (const path of ['', '/tokens', '/team', '/domains', '/ports', '/settings', '/profile', '/billing',
      '/admin', '/admin/accounts', '/admin/users', '/admin/tunnels', '/admin/payments']) {
      await visit(path)
      assert.equal(await page.evaluate(() => document.documentElement.lang), lang)
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewport({ width, height: 810 })
        await fits(path)
        if (process.env.PB_SNAPSHOTS && lang === 'ru' && [390, 1440].includes(width)) {
          await page.screenshot({ path: '/tmp/pb-ui-' + path.replaceAll('/', '-') + width + '.png' })
        }
      }
    }
    await page.setViewport({ width: 360, height: 640 })
    assert.match(await page.$eval('.admin-list', el => el.innerText), /12[.,]50/)
    await page.select('.admin-tools select', 'failed')
    assert.equal(await page.$$eval('tbody tr', rows => rows.length), 1)
    await page.click('tbody a[href*="/accounts"]')
    await page.waitForSelector('.admin-action')
    assert.equal(await page.$eval('.admin-tools input', el => el.value), accountId)
    await page.select('.admin-tools select', 'blocked')
    assert.equal(await page.$$eval('tbody tr', rows => rows.length), 1)
    await page.select('.admin-tools select', '')
    await page.click('.admin-list > div:last-child button:last-child')
    assert.equal(await page.$$eval('tbody tr', rows => rows.length), 2)
    await page.click('.admin-action')
    await page.waitForSelector('dialog[open]')
    await fits('block dialog')
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog', { hidden: true })
    await visit('/admin')
    await page.click('.admin-period:last-child')
    assert.equal(await page.$$eval('tbody tr', rows => rows.length), 30)
    await page.click('.workspace section button[aria-label]')
    await page.waitForSelector('aside.workspace-sidebar:not(.hidden)')
    await new Promise(resolve => setTimeout(resolve, 350))
    await page.click('aside a[href="/app/admin/tunnels"]')
    await page.waitForSelector('.admin-action')
    await page.click('.admin-action')
    await page.click('dialog button:last-child.bg-red-600')
    await page.waitForSelector('dialog', { hidden: true })
    await page.waitForSelector('.admin-list [role=status] .text-emerald-700')
  }
  assert.equal(actions, 2)
  user.roles = ['ACCOUNT_ADMIN']
  await visit('/admin/payments')
  await page.waitForFunction(() => location.pathname === '/app')
  assert.equal(await page.$('a[href="/app/admin"]'), null)
  assert.deepEqual(errors, [])
  console.log('Workspace checks passed for 13 routes in both languages, 5 widths, navigation, filters, roles and confirmations.')
} finally {
  await browser.close()
}
