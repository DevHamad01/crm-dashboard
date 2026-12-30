import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { brand } from '@/brand'
import { stageName } from '@/data/crm'
import { cx, usd } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'
import { Avatar, Badge, Icon, Monogram, type IconName } from './ui'

const filters = ['All', 'Contacts', 'Deals', 'Companies'] as const
type Filter = (typeof filters)[number]
interface Row {
  key: string
  group: string
  lead: ReactNode
  title: string
  sub: string
  right?: ReactNode
  run: () => void
}
const disc = (icon: IconName) => <span className="grid size-30 place-items-center rounded-full bg-ink/5 text-body"><Icon name={icon} size={15} /></span>

export function CommandPalette() {
  const { cmdk, setCmdk } = useCrm()
  return createPortal(<AnimatePresence>{cmdk && <Palette onClose={() => setCmdk(false)} />}</AnimatePresence>, document.body)
}

function Palette({ onClose }: { onClose: () => void }) {
  const { companies, deals, contacts, openNewDeal, toast } = useCrm()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [cursor, setCursor] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const { rows, ms } = useMemo(() => {
    const t0 = performance.now()
    const s = q.trim().toLowerCase()
    const hit = (...f: string[]) => !s || f.some((x) => x.toLowerCase().includes(s))
    const go = (to: string) => () => { onClose(); navigate(to) }
    const out: Row[] = []
    const cap = s ? 6 : 3
    const cos = companies.filter((c) => hit(c.name, c.industry, c.city)).slice(0, cap)
    if (filter === 'All' || filter === 'Companies')
      cos.forEach((c) => out.push({ key: `co-${c.id}`, group: 'Companies', lead: <Monogram size={30} dark>{c.name[0]}</Monogram>, title: c.name, sub: `${c.industry} · ${c.city} · ${contacts.filter((p) => p.companyId === c.id).length} contacts · owner ${personName(c.ownerId)}`, right: <Badge tone={c.status === 'Customer' ? 'green' : c.status === 'Prospect' ? 'blue' : 'yellow'} dot>{c.status}</Badge>, run: go(`/companies/${c.id}`) }))
    if (filter === 'All' || filter === 'Deals')
      deals.filter((d) => hit(d.name, companyName(d.companyId))).slice(0, cap).forEach((d) => out.push({ key: `d-${d.id}`, group: 'Deals', lead: disc('dollar'), title: d.name, sub: d.stage === 'won' || d.stage === 'lost' ? `${stageName(d.stage)} · ${companyName(d.companyId)}` : `${stageName(d.stage)} · closes ${d.close}`, right: <span className="text-13 font-semibold">{usd(d.value)}</span>, run: go(`/deals/${d.id}`) }))
    if (filter === 'All' || filter === 'Contacts')
      contacts.filter((p) => hit(p.name, p.title, companyName(p.companyId))).slice(0, cap).forEach((p) => out.push({ key: `p-${p.id}`, group: 'Contacts', lead: <Avatar id={p.id} size={30} />, title: p.name, sub: `${p.title} · ${companyName(p.companyId)}`, right: p.role && <Badge dot tone={p.role === 'Signer' ? 'dark' : p.role === 'Champion' ? 'green' : 'gray'}>{p.role}</Badge>, run: go(`/contacts/${p.id}`) }))
    if (filter === 'All') {
      if (s && cos[0]) {
        const c = cos[0]
        const first = c.name.split(' ')[0]
        out.push({ key: 'x-deal', group: 'Actions', lead: disc('plus'), title: `Create deal for ${first}`, sub: 'Opens a new deal with the company filled in', run: () => { onClose(); openNewDeal({ companyId: c.id }) } })
        out.push({ key: 'x-mail', group: 'Actions', lead: disc('mail'), title: `Email ${first} contacts`, sub: `${contacts.filter((p) => p.companyId === c.id).length} people · use a template`, run: () => { onClose(); navigate('/inbox'); toast('Template ready', `${first} contacts added`) } })
      }
      const pages: [string, string, IconName][] = [['Dashboard', '/', 'home'], ['Pipeline', '/pipeline', 'pipeline'], ['Forecast', '/forecast', 'graph'], ['Inbox', '/inbox', 'inbox'], ['Calendar', '/calendar', 'calendar'], ['Tasks', '/tasks', 'tasks'], ['Reports', '/reports', 'reports'], ['Sequences', '/sequences', 'megaphone'], ['Quote Q-2026-118', '/quotes/Q-2026-118', 'doc'], ['Tickets', '/tickets', 'tickets'], ['Invoices', '/invoices', 'wallet'], ['Meetings', '/meetings', 'video'], ['Settings', '/settings', 'settings']]
      pages.filter(([n]) => s && n.toLowerCase().includes(s)).forEach(([n, to, icon]) => out.push({ key: to, group: 'Go to', lead: disc(icon), title: n, sub: `Open ${n} in ${brand.name}`, run: go(to) }))
      if (!s) out.push({ key: 'x-new', group: 'Actions', lead: disc('plus'), title: 'Create deal', sub: 'Opens a new deal', run: () => { onClose(); openNewDeal() } })
    }
    return { rows: out, ms: Math.max(1, Math.round(performance.now() - t0)) }
  }, [q, filter, companies, deals, contacts, navigate, onClose, openNewDeal, toast])

  useEffect(() => setCursor(0), [q, filter])
  useEffect(() => {
    list.current?.querySelector(`[data-i="${cursor}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [cursor])
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (rows.length) setCursor((c) => (c + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      rows[cursor]?.run()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      setFilter(filters[(filters.indexOf(filter) + (e.shiftKey ? 3 : 1)) % 4])
    } else if (e.key === 'Escape') onClose()
  }
  const kbd = (k: string, label: string) => <span className="flex items-center gap-6"><kbd className="rounded-6 bg-ink/6 px-6 py-2 font-sans text-11 text-body">{k}</kbd>{label}</span>
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="fixed inset-0 z-50 bg-[#eef1fb]/50 px-12 backdrop-blur-[.35rem]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div role="dialog" aria-modal aria-label="Search" initial={{ y: -10, scale: 0.985 }} animate={{ y: 0, scale: 1 }} exit={{ y: -6, opacity: 0 }} transition={{ type: 'spring', duration: 0.3, bounce: 0.1 }} onKeyDown={key} className="popover mx-auto mt-60 flex max-h-[calc(100vh-6rem)] w-full max-w-680 flex-col overflow-hidden rounded-24! lg:mt-118 lg:max-h-653">
        <div className="hairline flex h-64 shrink-0 items-center gap-12 border-b px-20">
          <Icon name="search" size={19} className="text-body" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search contacts, deals..." aria-label="Search" role="combobox" aria-expanded aria-controls="cmdk-list" aria-activedescendant={rows[cursor] ? `cmdk-${cursor}` : undefined} className="min-w-0 flex-1 bg-transparent text-16 font-medium placeholder:font-normal placeholder:text-faint" />
          <div className="hidden gap-7 sm:flex">
            {filters.map((f) => <button key={f} type="button" tabIndex={-1} onClick={() => setFilter(f)} className={cx('h-24 rounded-full px-10 text-12 font-medium', f === filter ? 'bg-ink text-white' : 'bg-ink/5 text-body hover:bg-ink/10')}>{f}</button>)}
          </div>
        </div>
        <div ref={list} id="cmdk-list" role="listbox" aria-label="Results" className="scroll-thin min-h-0 flex-1 overflow-y-auto px-8 pt-12 pb-8">
          {rows.map((r, i) => (
            <div key={r.key}>
              {rows[i - 1]?.group !== r.group && <p className="px-12 pt-9 pb-7 text-12 text-mute">{r.group}</p>}
              <div id={`cmdk-${i}`} data-i={i} role="option" aria-selected={i === cursor} onPointerMove={() => setCursor(i)} onClick={r.run} className={cx('flex h-50 cursor-pointer items-center gap-12 rounded-12 px-12', i === cursor && 'bg-white shadow-[0_.2rem_.9rem_rgb(60_70_130/.13)]')}>
                {r.lead}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-13 font-semibold">{r.title}</span>
                  <span className="block truncate text-12 text-mute">{r.sub}</span>
                </span>
                {r.right}
                {i === cursor && <kbd className="hidden rounded-6 bg-ink/6 px-6 py-2 font-sans text-11 text-mute sm:block">↵</kbd>}
              </div>
            </div>
          ))}
          {!rows.length && <p className="px-12 py-40 text-center text-13 text-mute">Nothing matches “{q}”. Try a company or a person.</p>}
        </div>
        <div className="hairline flex h-46 shrink-0 items-center gap-16 border-t px-20 text-12 text-mute">
          <span className="hidden gap-16 sm:flex">{kbd('↑↓', 'Navigate')}{kbd('↵', 'Open')}{kbd('⌘K', 'Close')}{kbd('Tab', 'Filter')}</span>
          <span className="ml-auto">{rows.length} results in {ms} ms</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
