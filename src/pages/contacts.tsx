import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { brand } from '@/brand'
import { ActivityRow } from '@/components/activity'
import { Gauge, Legend } from '@/components/charts'
import { NewDealButton, Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Disc, Empty, Field, Icon, MenuItem, Modal, Monogram, Popover, Progress, SearchField, Select, type IconName } from '@/components/ui'
import type { Person } from '@/data/types'
import { cx, download, series, toCsv, uid, usd } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'
import { DealTable } from './pipeline'
import { motion } from 'motion/react'

const segments = ['All', 'Customers', 'Prospects', 'Leads'] as const
const segStatus = { All: null, Customers: 'Customer', Prospects: 'Prospect', Leads: 'Lead' } as const
export const statusTone = (s: string) => (s === 'Customer' ? 'green' : s === 'Prospect' ? 'blue' : s === 'Churn risk' ? 'yellow' : 'gray') as 'green' | 'blue' | 'yellow' | 'gray'

export function ContactsList() {
  const { contacts, companies, set, toast } = useCrm()
  const navigate = useNavigate()
  const [seg, setSeg] = useState<(typeof segments)[number]>('All')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'Name' | 'Health' | 'Lifetime value'>('Name')
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: '', title: '', email: '', companyId: 'northwind' })
  const rows = contacts
    .filter((c) => (!segStatus[seg] || c.status === segStatus[seg]) && `${c.name} ${companyName(c.companyId)} ${c.email}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'Name' ? a.name.localeCompare(b.name) : sort === 'Health' ? b.health - a.health : b.ltv - a.ltv))
  const exportCsv = () => {
    download('contacts.csv', toCsv([['Name', 'Title', 'Company', 'Email', 'Status', 'Health', 'Lifetime value'], ...rows.map((c) => [c.name, c.title, companyName(c.companyId), c.email, c.status, c.health, c.ltv])]))
    toast('Export ready', `${rows.length} contacts`)
  }
  return (
    <Page title="Contacts" sub={`${contacts.length} people · ${companies.length} companies`} tabs={segments} tab={seg} onTab={setSeg} left={<SearchField value={q} onChange={setQ} placeholder="Search contacts..." className="w-220" />}
      actions={<><Select icon="sort" value={sort} options={['Name', 'Health', 'Lifetime value'] as const} onChange={setSort} /><Button icon="download" onClick={exportCsv}>Export</Button><Button dark icon="plus" onClick={() => setAdding(true)}>New contact</Button></>}>
      <Card className="scroll-thin overflow-auto px-20 pb-12 lg:h-full">
        <table className="w-full min-w-840 text-13">
          <thead><tr className="text-left text-12 text-mute">{['Name', 'Company', 'Status', 'Health', 'Lifetime value', 'Last contact', 'Owner'].map((h) => <th key={h} className="py-14 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map((c) => (
            <tr key={c.id} onClick={() => navigate(`/contacts/${c.id}`)} className="hairline cursor-pointer border-t transition-colors hover:bg-white/30">
              <td className="py-8"><span className="flex items-center gap-12"><Avatar id={c.id} size={32} /><span><button type="button" className="block font-semibold">{c.name}</button><span className="text-12 text-mute">{c.title}</span></span></span></td>
              <td className="text-body">{companyName(c.companyId)}</td>
              <td><Badge dot tone={statusTone(c.status)}>{c.status}</Badge></td>
              <td><span className="flex items-center gap-10 text-12 text-mute"><Progress className="w-80" value={c.health} />{c.health}</span></td>
              <td className="num font-semibold">{c.ltv ? usd(c.ltv) : '—'}</td><td className="text-body">{c.lastContact}</td>
              <td><span className="flex items-center gap-8 text-body"><Avatar id={c.ownerId} size={24} />{personName(c.ownerId)}</span></td>
            </tr>))}</tbody>
        </table>
        {!rows.length && <Empty icon="contacts" title="No contacts found" body="Try another name or segment." />}
      </Card>
      <Modal open={adding} onClose={() => setAdding(false)} title="New contact">
        <form className="space-y-14" onSubmit={(e) => {
          e.preventDefault()
          const c: Person = { ...f, id: `p-${uid()}`, avatar: '', phone: '—', location: '—', tz: 'UTC', status: 'Lead', tags: ['New'], ltv: 0, emails: 0, health: 50, lastContact: 'Never', ownerId: 'me' }
          set({ contacts: [...contacts, c] })
          setAdding(false)
          setF({ name: '', title: '', email: '', companyId: 'northwind' })
          toast('Contact added', c.name)
          navigate(`/contacts/${c.id}`)
        }}>
          <Field label="Full name"><input required className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-12"><Field label="Job title"><input required className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label="Company"><select className="field" value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
          <Field label="Work email"><input required type="email" className="field" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <div className="flex justify-end gap-8 pt-4"><Button onClick={() => setAdding(false)}>Cancel</Button><Button dark type="submit">Add contact</Button></div>
        </form>
      </Modal>
    </Page>
  )
}

const tabs = ['Overview', 'Activity', 'Deals', 'Emails', 'Files'] as const
const engagement: [number, number][] = [[24, 10], [36, 24], [28, 14], [47, 32], [40, 20], [54, 22], [42, 30], [62, 42], [50, 22], [70, 32], [58, 42], [82, 52]]
const amaraThreads = [
  { id: 'amara', title: 'Re: Security questionnaire', body: 'All 42 answers attached. Our CISO signed off this morning.', when: 'Dec 16', isNew: true },
  { id: 'elena', title: 'Rollout plan for 120 seats', body: 'Proposing two waves: London in January, Rotterdam in February...', when: 'Dec 14' },
  { id: 'amara', title: 'SSO setup call', body: 'Thanks for the walkthrough, sharing the recording with the team.', when: 'Dec 11' },
  { id: 'leo', title: 'Procurement: vendor form', body: 'Could you complete the vendor onboarding form before Friday?', when: 'Dec 8' },
  { id: 'amara', title: 'Intro to Atlas Freight IT', body: 'Looping in Peter (CFO) and Leo from procurement.', when: 'Dec 2' },
]

export function ContactPage() {
  const { id } = useParams()
  const { contacts, deals, companies, conversations, events, activities, followed, set, toast, addEvent, log } = useCrm()
  const navigate = useNavigate()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview')
  const c = contacts.find((x) => x.id === id)
  if (!c) return <Page title="Contact not found"><Card className="h-full"><Empty icon="contacts" title="No such contact" body="Open the contacts list to find someone else." /></Card></Page>
  const co = companies.find((x) => x.id === c.companyId)
  const mine = deals.filter((d) => d.contactId === c.id || (d.companyId === c.companyId && c.id !== 'peter'))
  const open = mine.filter((d) => d.stage !== 'won' && d.stage !== 'lost')
  const first = c.name.split(' ')[0]
  const isAmara = c.id === 'amara'
  const threads = isAmara ? amaraThreads : conversations.filter((x) => x.contactId === c.id).map((x) => ({ id: c.id, title: x.subject, body: x.messages.at(-1)!.items.at(-1)!.body[0], when: x.time, isNew: x.unread }))
  const seed = c.name.length * 17
  const bars = isAmara ? engagement : series(seed, 12, 0.25, 0.85).map((v, i): [number, number] => [v * (50 + i * 3), v * 40])
  const following = followed.includes(c.id)
  const next = events.find((e) => e.date > '2026-12-18' && e.people.includes(c.id))
  const book = () => { addEvent({ title: `Call with ${c.name}`, sub: co?.name ?? '', date: '2026-12-18', start: 11 * 60, end: 11 * 60 + 30, color: 'violet', calendar: 'Customers', people: [c.id, 'me'], video: 'meet.mocrm.app/call' }); toast('Meeting booked', 'Fri, Dec 18 · 11:00') }
  const quick: [string, IconName, () => void][] = [['Email', 'mail', () => navigate('/inbox')], ['Call', 'phone', () => { log({ contactId: c.id, kind: 'call', title: `Call with ${c.name}`, body: 'Outgoing call logged.' }); toast(`Calling ${first}...`, c.phone) }], ['Meet', 'video', () => navigate('/meetings/atlas-renewal')], ['Book', 'calendar', book]]
  const time = (() => { try { return new Date().toLocaleTimeString('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit' }) } catch { return '—' } })()
  const facts: [IconName, string, string?][] = [['mail', c.email, `mailto:${c.email}`], ['phone', c.phone, `tel:${c.phone}`], ['globe', c.location], ['clock', `Local time ${time}`], ['link', `linkedin.com/in/${c.name.toLowerCase().replace(/\W/g, '')}`]]

  return (
    <Page title={c.name} sub={<><Link to="/contacts">Contacts</Link> / {co?.name}</>} tabs={tabs} tab={tab} onTab={setTab}
      actions={<>
        <Button icon={following ? 'bellOff' : 'bell'} onClick={() => { set({ followed: following ? followed.filter((x) => x !== c.id) : [...followed, c.id] }); toast(following ? 'Unfollowed' : 'Following', c.name) }}>{following ? 'Following' : 'Follow'}</Button>
        <Popover trigger={({ toggle }) => <Button icon="dots" onClick={toggle}>More</Button>}>
          <MenuItem icon="copy" onClick={() => { navigator.clipboard?.writeText(c.email).catch(() => {}); toast('Email copied', c.email) }}>Copy email</MenuItem>
          <MenuItem icon="download" onClick={() => download(`${c.id}.vcf`, `BEGIN:VCARD\nVERSION:3.0\nFN:${c.name}\nTITLE:${c.title}\nORG:${co?.name}\nEMAIL:${c.email}\nTEL:${c.phone}\nEND:VCARD`, 'text/vcard')}>Download vCard</MenuItem>
        </Popover>
        <NewDealButton />
      </>}>
      <div className="grid gap-16 lg:h-full lg:grid-cols-[360fr_938fr]">
        <Card className="scroll-none flex flex-col px-23 pt-20 pb-20 lg:overflow-y-auto">
          <div className="text-center">
            <Avatar id={c.id} size={90} className="mx-auto border-[.22rem] border-white shadow-[0_.3rem_1rem_rgb(70_80_140/.18)]" />
            <h2 className="mt-11 text-18 font-semibold tracking-[-.03em]">{c.name}</h2><p className="mt-7 text-13 text-mute">{c.title} · {co?.name}</p>
            <div className="mt-8 flex justify-center gap-10"><Badge dot tone={statusTone(c.status)}>{c.status}</Badge>{c.role && <Badge tone="violet"><Icon name="crown" size={11} />{c.role}</Badge>}</div>
          </div>
          <div className="mt-16 grid grid-cols-4 gap-8">{quick.map(([l, i, fn]) => <button key={l} type="button" onClick={fn} className="tile flex h-58 flex-col items-center justify-center gap-5 text-12 font-medium transition hover:bg-white/70 active:scale-95"><Icon name={i} size={17} />{l}</button>)}</div>
          <h3 className="mt-28 text-13 font-semibold">About</h3>
          <ul className="mt-9 space-y-9 text-12 text-body">{facts.map(([i, t, href]) => <li key={t} className="flex items-center gap-9"><Icon name={i} size={14} className="text-mute" />{href ? <a href={href} className="truncate hover:underline">{t}</a> : <span className="truncate">{t}</span>}</li>)}</ul>
          <Link to={`/companies/${c.companyId}`} className="tile mt-26 flex h-60 shrink-0 items-center gap-12 px-11 hover:bg-white/60"><Monogram size={36}>{co?.name[0]}</Monogram><span className="flex-1"><b className="block text-13 font-semibold">{co?.name}</b><span className="text-11 text-mute">{co?.industry} · {co?.employees} employees</span></span><Icon name="right" size={14} /></Link>
          <h3 className="mt-28 text-13 font-semibold">Next meeting</h3>
          {next ? <Link to="/calendar?date=2026-12-22" className="tile mt-9 flex h-50 shrink-0 items-center gap-12 px-11 hover:bg-white/60"><Disc icon="calendar" size={30} /><span><b className="block text-13 font-semibold">{next.title}</b><span className="text-11 text-mute">Tue, Dec 22 · 10:00 · 45 min</span></span></Link> : <button type="button" onClick={book} className="tile mt-9 flex h-50 shrink-0 items-center justify-center gap-8 text-12 font-medium hover:bg-white/60"><Icon name="plus" size={14} />Book a meeting</button>}
          <div className="mt-17 flex flex-wrap gap-8">{c.tags.map((t) => <Badge key={t} tone={/renewal/i.test(t) ? 'violet' : 'gray'}>{t}</Badge>)}</div>
        </Card>

        {tab === 'Overview' ? (
          <div className="grid min-h-0 gap-13 lg:grid-rows-[minmax(0,98fr)_minmax(0,265fr)_minmax(0,330fr)]">
            <div className="grid grid-cols-2 gap-16 lg:grid-cols-[197fr_197fr_197fr_301fr]">
              {[['Lifetime value', c.ltv ? usd(c.ltv) : '—', c.ltv ? '+$28,800 this year' : 'No purchases yet'], ['Open deals', String(isAmara ? 2 : open.length), `${usd(isAmara ? 41200 : open.reduce((s, d) => s + (d.value * d.prob) / 100, 0))} weighted`], ['Last contact', c.lastContact, 'Call · 18 min'], ['Emails', String(c.emails), '62% reply rate']].map(([a, b, d]) => <Card key={a} className="flex min-h-96 flex-col justify-between px-17 py-13 lg:min-h-0"><p className="text-12 text-mute">{a}</p><p className="text-22 leading-26 font-semibold tracking-[-.035em] whitespace-nowrap">{b}</p><p className="text-11 text-mute">{d}</p></Card>)}
            </div>
            <div className="grid min-h-0 gap-16 lg:grid-cols-[622fr_301fr]">
              <Card className="flex min-h-240 flex-col p-18 lg:min-h-0">
                <CardTitle sub="last 12 weeks" right={<Legend items={[['Emails', '#17181f'], ['Meetings', 'rgb(18 18 30/.25)']]} />}>Engagement</CardTitle>
                <div className="mt-14 flex min-h-0 flex-1 items-end">{bars.map(([e, m], i) => <div key={i} className="group relative flex h-full flex-1 flex-col justify-end"><div className="flex min-h-0 flex-1 items-end justify-center gap-3">
                  <motion.span initial={{ height: 0 }} animate={{ height: `${e}%` }} transition={{ delay: i * 0.02, duration: 0.5 }} className="w-14 rounded-full" style={{ background: `rgb(35 20 35 / ${0.32 + i * 0.053})` }} /><motion.span initial={{ height: 0 }} animate={{ height: `${m}%` }} transition={{ delay: i * 0.02, duration: 0.5 }} className="w-8 rounded-full bg-ink/12" /></div>
                  <span className="mt-8 text-center text-10 text-mute">W{40 + i}</span><span className={cx("pointer-events-none absolute -top-2 z-10 rounded-8 bg-ink px-8 py-4 text-11 whitespace-nowrap text-white opacity-0 group-hover:opacity-100", i > 9 ? "right-0" : i < 1 ? "left-0" : "left-1/2 -translate-x-1/2")}>{Math.round(e / 5)} emails · {Math.round(m / 14)} meetings</span></div>)}</div>
              </Card>
              <Card className="flex flex-col p-18 pt-14">
                <CardTitle>Relationship health</CardTitle>
                <div className="relative mt-2 min-h-120 flex-1 lg:min-h-0"><Gauge value={c.health} /><div className="absolute inset-0 flex flex-col items-center justify-center pt-14 text-center"><span className="text-10 text-mute">{c.health > 75 ? 'Strong' : c.health > 55 ? 'Steady' : 'Weak'}</span><span className="text-32 leading-34 font-semibold tracking-[-.04em]">{c.health}</span><span className="text-9 text-ok">+6 pts this month</span></div></div>
                <p className="px-8 text-center text-12 leading-15">{c.health > 75 ? 'Strong. Replies within a day and joined the last 3 meetings.' : c.health > 55 ? 'Steady. Replies in two days, missed one meeting.' : 'Needs attention. No reply in the last week.'}</p>
                <div className="mt-8 grid grid-cols-3 gap-8 text-center">{[['Reply', 6], ['Meetings', 2], ['Sentiment', -8]].map(([l, d]) => <div key={l} className="well py-5"><p className="text-13 leading-16 font-semibold">{Math.min(99, c.health + Number(d))}</p><p className="text-10 text-mute">{l}</p></div>)}</div>
              </Card>
            </div>
            <Card className="flex min-h-0 flex-col px-18 pt-13 pb-4">
              <CardTitle right={<Link to="/inbox" className="flex items-center gap-6 text-12 font-medium text-body hover:text-ink">Open inbox<Icon name="arrowRight" size={13} /></Link>}>Recent conversations</CardTitle>
              <ul className="mt-9 flex flex-1 flex-col">{threads.map((t, i) => <li key={i} className="hairline flex min-h-54 flex-1 border-t"><button type="button" onClick={() => navigate('/inbox')} className="flex w-full items-center gap-14 px-3 text-left hover:bg-white/25"><Avatar id={t.id} size={26} /><span className="min-w-0 flex-1"><span className="flex items-center gap-10 text-13 leading-18 font-semibold">{t.title}{t.isNew && <Badge tone="violet" className="h-16!">New</Badge>}</span><span className="block truncate text-12 text-mute">{t.body}</span></span><span className="text-12 text-mute">{t.when}</span></button></li>)}</ul>
              {!threads.length && <Empty icon="inbox" title="No conversations yet" body={`Send ${first} the first email.`} />}
            </Card>
          </div>
        ) : tab === 'Deals' ? (mine.length ? <DealTable deals={mine} /> : <Card><Empty icon="pipeline" title="No deals yet" body={`Create the first deal for ${co?.name}.`} /></Card>)
          : <Card className="scroll-thin overflow-y-auto p-20"><CardTitle>{tab}</CardTitle><div className="mt-14">{(() => {
            const rows = activities.filter((a) => (a.contactId === c.id || mine.some((d) => d.id === a.dealId)) && (tab === 'Activity' || a.kind === (tab === 'Emails' ? 'email' : 'file')))
            return rows.length ? rows.map((a, i) => <ActivityRow key={a.id} a={a} last={i === rows.length - 1} showDeal />) : <Empty icon="notes" title={`No ${tab.toLowerCase()} yet`} body={`Anything ${brand.name} logs for ${first} shows up here.`} />
          })()}</div></Card>}
      </div>
    </Page>
  )
}
