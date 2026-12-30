// Screenshots every screen: node scripts/shots.mjs <outDir> [width] [height] [only]
import puppeteer from 'puppeteer-core'
const [out, w = '1440', h = '900', only = ''] = process.argv.slice(2)
const base = process.env.BASE ?? 'http://localhost:4173'
const pages = {
  login: '/login', dash: '/', pipeline: '/pipeline', deal: '/deals/northwind-renewal', contact: '/contacts/amara', inbox: '/inbox', calendar: '/calendar', reports: '/reports', forecast: '/forecast', sequences: '/sequences', quote: '/quotes/Q-2026-118', meeting: '/meetings/atlas-renewal',
  contacts: '/contacts', companies: '/companies', company: '/companies/northwind', tasks: '/tasks', tickets: '/tickets', invoices: '/invoices', meetings: '/meetings', settings: '/settings', list: '/pipeline?view=list',
}
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const names = Object.keys(pages).filter((n) => !only || only.split(',').includes(n))
await Promise.all([0, 1, 2, 3].map(async (k) => {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: +w, height: +h, isMobile: +w < 600, hasTouch: +w < 600 })
  let cur = ''
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(cur, m.type(), m.text()))
  page.on('pageerror', (e) => console.log(cur, 'PAGEERROR', e.message))
  page.on('response', (r) => r.status() >= 400 && console.log(cur, r.status(), r.url()))
  await page.goto(base + '/login')
  await page.evaluate(() => localStorage.setItem('mo-crm-demo', JSON.stringify({ state: { signedIn: true }, version: 1 })))
  for (const n of names.filter((_, i) => i % 4 === k)) {
    cur = n
    await page.goto(base + pages[n], { waitUntil: 'networkidle0' })
    await new Promise((r) => setTimeout(r, 1300))
    const o = await page.evaluate((w) => document.documentElement.scrollWidth - w, +w)
    if (o > 0) console.log(n, 'overflow-x', o)
    await page.screenshot({ path: `${out}/${n}.png` })
  }
}))
await browser.close()
