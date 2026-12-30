// Clicks through the main flows in a throwaway browser profile.
// Usage: `npm run preview` in one terminal, then `npm run smoke` in another.
import puppeteer from 'puppeteer-core'

const base = process.env.BASE ?? 'http://localhost:4173'
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await puppeteer.launch({ executablePath: chrome, headless: true })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = 0

async function run(name, path, fn) {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 1440, height: 900 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const text = () => page.evaluate(() => document.body.innerText)
  const until = async (want, s) => {
    for (let i = 0; i < 30; i++) {
      if ((await text()).includes(s) === want) return
      await wait(100)
    }
    throw new Error(`${want ? 'text not found' : 'text still there'}: ${s}`)
  }
  const h = {
    page,
    text,
    has: (s) => until(true, s),
    not: (s) => until(false, s),
    async btn(label, nth = 0) {
      const found = await page.evaluateHandle(
        (l, n) => [...document.querySelectorAll('button,a,[role=tab],[role=menuitem]')].filter((b) => (b.innerText.trim() === l || b.getAttribute('aria-label') === l) && b.offsetParent)[n],
        label, nth,
      )
      const el = found.asElement()
      if (!el) throw new Error(`no button: ${label}`)
      await el.click()
      await wait(300)
    },
    async type(sel, v) {
      await page.waitForSelector(sel, { timeout: 4000 })
      await page.click(sel, { count: 3 })
      await page.type(sel, v)
    },
    state: () => page.evaluate(() => JSON.parse(localStorage.getItem('mo-crm-demo')).state),
  }
  try {
    await page.goto(base + '/login')
    if (path !== '/login') await page.evaluate(() => localStorage.setItem('mo-crm-demo', JSON.stringify({ state: { signedIn: true }, version: 1 })))
    await page.goto(base + path, { waitUntil: 'networkidle0' })
    await wait(500)
    await fn(h)
    if (errors.length) throw new Error('console: ' + errors.join(' | '))
    console.log('ok  ', name)
  } catch (e) {
    failed++
    console.log('FAIL', name, '-', e.message.slice(0, 300))
  }
  await ctx.close()
}

const tests = [
  ['signed-out users go to login, sign in works', '/login', async (h) => {
    await h.page.goto(base + '/pipeline')
    await h.has('Welcome back')
    await h.btn('Sign in')
    await wait(1800)
    await h.not('Welcome back')
  }],
  ['search palette opens a deal', '/', async (h) => {
    await h.page.keyboard.down('Control')
    await h.page.keyboard.press('k')
    await h.page.keyboard.up('Control')
    await wait(400)
    await h.page.keyboard.type('northwind ren')
    await wait(300)
    await h.page.keyboard.press('Enter')
    await h.has('Deal #1042')
  }],
  ['new deal is created and survives a reload', '/pipeline', async (h) => {
    await h.btn('New deal', 1)
    const inputs = await h.page.$$('form input:not([type=range])')
    await inputs[0].click({ count: 3 })
    await inputs[0].type('Smoke deal')
    for (const i of inputs.slice(1)) {
      if ((await i.evaluate((e) => e.type)) !== 'number') continue
      await i.click({ count: 3 })
      await i.type('12345')
    }
    await h.page.evaluate(() => document.querySelector('form').requestSubmit())
    await h.has('Smoke deal')
    await h.page.reload({ waitUntil: 'networkidle0' })
    await h.has('Smoke deal')
  }],
  ['dragging a card moves the stage', '/pipeline', async (h) => {
    const [x, y] = await h.page.evaluate(() => {
      const e = [...document.querySelectorAll('*')].filter((n) => n.children.length === 0 && n.textContent.trim() === 'Analytics add-on').at(-1).getBoundingClientRect()
      return [e.x + e.width / 2, e.y + e.height / 2]
    })
    const m = h.page.mouse
    await m.move(x, y)
    await m.down()
    await m.move(x + 20, y + 10, { steps: 4 })
    await m.move(1020, 560, { steps: 12 })
    await wait(200)
    await m.up()
    await wait(500)
    const s = (await h.state()).deals.find((d) => d.name === 'Analytics add-on').stage
    if (s !== 'negotiation') throw new Error('stage is ' + s)
  }],
  ['deal: log a note, mark as won', '/deals/northwind-renewal', async (h) => {
    await h.type('form input', 'Smoke note')
    await h.page.keyboard.press('Enter')
    await h.has('Smoke note')
    await h.btn('Mark as won')
    await h.has('100%')
  }],
  ['inbox: suggested reply is sent', '/inbox', async (h) => {
    await h.btn('Share legal checklist')
    await h.btn('Send')
    await h.has('Sent to Amara')
    await h.has('Just now')
    await h.btn('Unread')
    await h.btn('All')
  }],
  ['calendar: open event and reschedule', '/calendar', async (h) => {
    await h.page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.innerText.startsWith('Northwind kickoff')).click())
    await h.has('Video call · meet.mocrm.app')
    await h.btn('Reschedule')
    await h.has('Reschedule event')
    await h.page.evaluate(() => {
      const i = document.querySelector('input[type=time]')
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '10:30')
      i.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await h.btn('Save changes')
    await h.has('10:30–12:30')
  }],
  ['calendar: new event, month and day view', '/calendar', async (h) => {
    await h.btn('New event')
    await h.type('form input', 'Smoke event')
    await h.btn('Create event')
    await h.has('Smoke event')
    await h.btn('Month')
    await h.has('Smoke event')
    await h.btn('Next')
    await h.has('January 2027')
    await h.btn('Today')
    await h.btn('Day')
    await h.has('Lumen vendor review')
  }],
  ['reports: tabs, owner filter, export', '/reports', async (h) => {
    for (const t of ['Activity', 'Team', 'Revenue']) await h.btn(t)
    await h.btn('All owners')
    await h.btn('Elena Novak')
    await h.has('$104K')
    await h.btn('Export report')
    await h.has('Report exported')
  }],
  ['forecast: span and submit', '/forecast', async (h) => {
    await h.btn('Year')
    await h.has('$2.56M')
    await h.btn('Quarter')
    await h.btn('Submit forecast')
    await h.has('Forecast submitted')
  }],
  ['sequences: pause, edit, create', '/sequences', async (h) => {
    await h.btn('Pause')
    await h.has('6 active')
    await h.btn('Edit')
    await h.btn('Add step')
    await h.btn('Save')
    await h.has('7 steps over')
    await h.btn('New sequence')
    await h.type('form input', 'Smoke seq')
    await h.btn('Create')
    await h.has('Smoke seq')
  }],
  ['quote: edit a price, total follows, send', '/quotes/Q-2026-118', async (h) => {
    await h.has('$94,200')
    await h.page.click('input[aria-label="Data migration price"]')
    await wait(150)
    await h.page.keyboard.type('4400')
    await h.page.keyboard.press('Tab')
    await h.has('$95,700')
    await h.btn('Send for signature')
    await h.has('Sent · v3')
  }],
  ['meeting: play, apply updates, ask', '/meetings/atlas-renewal', async (h) => {
    await h.btn('Play')
    await wait(1500)
    await h.btn('Pause')
    if ((await h.text()).includes('18:06 /')) throw new Error('playhead did not move')
    await h.btn('Apply all updates')
    await h.has('All updates applied')
    const deal = (await h.state()).deals.find((d) => d.id === 'atlas-seats')
    if (deal.value !== 86400 || deal.close !== 'Feb 14') throw new Error('deal not updated: ' + JSON.stringify(deal))
    await h.btn('Ask about this call')
    await h.btn('What did they say about pricing?')
    await h.has('under $720')
  }],
  ['contacts, companies, tasks', '/contacts', async (h) => {
    await h.type('input', 'amara')
    await h.has('Amara Okafor')
    await h.page.goto(base + '/companies/northwind')
    await h.has('Northwind Co.')
    await h.page.goto(base + '/tasks')
    await h.type('input[aria-label="Quick add"]', 'Smoke task')
    await h.page.keyboard.press('Enter')
    await h.has('Smoke task')
    await wait(400) // the list animates to its new place
    await h.page.click('[aria-label="Smoke task"]')
    await h.has('Task completed')
  }],
  ['tickets, invoices, settings reset', '/tickets', async (h) => {
    await h.btn('Smart reply')
    await h.btn('Reply')
    await h.has('Reply sent')
    await h.page.goto(base + '/invoices')
    await h.has('New invoice')
    await h.btn('New invoice')
    await h.type('input[type=number]', '917')
    await h.btn('Create draft')
    await h.has('$917')
    await h.page.goto(base + '/settings')
    await h.has('Profile')
    await h.btn('Data')
    await h.btn('Reset demo data')
    await h.btn('Reset')
    await h.has('Demo data reset')
    await h.page.goto(base + '/invoices')
    await h.has('INV-2041')
    await h.not('$917')
  }],
]

const queue = [...tests]
await Promise.all([0, 1, 2, 3].map(async () => {
  while (queue.length) await run(...queue.shift())
}))
await browser.close()
console.log(failed ? `${failed} of ${tests.length} failed` : `all ${tests.length} passed`)
process.exitCode = failed ? 1 : 0
