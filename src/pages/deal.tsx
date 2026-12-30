import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { brand } from '@/brand'
import { ActivityRow } from '@/components/activity'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Empty, Field, Icon, IconButton, Modal, Select, Tabs, type IconName } from '@/components/ui'
import { stages, stageName } from '@/data/crm'
import type { Activity, ActivityKind, StageId, Tone } from '@/data/types'
import { cx, usd } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

const flow: StageId[] = ['lead', 'qualified', 'proposal', 'negotiation', 'won']
const views = ['Activity', 'Emails', 'Notes', 'Files'] as const
const kinds = ['All types', 'Calls', 'Meetings', 'Stage changes'] as const
const kindOf: Record<string, ActivityKind> = { Calls: 'call', Meetings: 'meeting', 'Stage changes': 'stage' }

function Stat({ icon, avatar, label, value, sub }: { icon?: IconName; avatar?: string; label: string; value: string; sub: string }) {
  return (
    <Card className="flex min-h-84 items-center gap-14 px-17">
      {avatar ? <Avatar id={avatar} size={38} ring /> : <span className="grid size-36 shrink-0 place-items-center rounded-full bg-white/45"><Icon name={icon!} size={18} /></span>}
      <div className="min-w-0"><p className="text-12 text-mute">{label}</p><p className="truncate text-18 leading-22 font-semibold tracking-[-.025em]">{value}</p><p className="truncate text-11 text-mute">{sub}</p></div>
    </Card>
  )
}

export default function DealPage() {
  const { id } = useParams()
  const { deals, activities, contacts, moveDeal, log, addTask, toast, busyToast, updateDeal } = useCrm()
  const navigate = useNavigate()
  const deal = deals.find((d) => d.id === id)
  const [view, setView] = useState<(typeof views)[number]>('Activity')
  const [kind, setKind] = useState<(typeof kinds)[number]>('All types')
  const [text, setText] = useState('')
  const [annual, setAnnual] = useState(true)
  const [draft, setDraft] = useState<{ to: string; subject: string; body: string } | null>(null)
  const [adding, setAdding] = useState(false)
  const [extra, setExtra] = useState<string[]>([])
  if (!deal) return <Page title="Deal not found"><Card className="h-full"><Empty icon="pipeline" title="This deal does not exist" body="It may have been removed when the demo data was reset." /></Card></Page>

  const main = deal.id === 'northwind-renewal'
  const co = companyName(deal.companyId)
  const contact = contacts.find((c) => c.id === deal.contactId)
  const first = (contact?.name ?? 'there').split(' ')[0]
  const all: Activity[] = activities.filter((a) => a.dealId === deal.id)
  const timeline = all.length ? all : [{ id: 'gen', dealId: deal.id, kind: 'stage' as const, title: `Deal in ${stageName(deal.stage)}`, body: `${usd(deal.value)} · ${deal.type}.`, byId: deal.ownerId, when: 'Dec 11 · 09:00' }]
  const list = timeline.filter((a) => {
    if (view === 'Emails') return a.kind === 'email'
    if (view === 'Notes') return a.kind === 'note'
    if (view === 'Files') return a.kind === 'file'
    return a.kind !== 'file' && (kind === 'All types' || a.kind === kindOf[kind])
  })
  const people: { id: string; sub: string; tag: string; tone: Tone }[] = main
    ? [{ id: 'peter', sub: 'CFO · Decision maker', tag: 'Signer', tone: 'dark' }, { id: 'amara', sub: 'IT lead · Champion', tag: 'Champion', tone: 'green' }, { id: 'leo', sub: 'Procurement', tag: 'Reviewer', tone: 'gray' }]
    : contacts.filter((c) => c.companyId === deal.companyId || c.id === deal.contactId).slice(0, 3).map((c) => ({ id: c.id, sub: c.title, tag: c.role ?? 'Contact', tone: (c.role === 'Champion' ? 'green' : c.role === 'Signer' ? 'dark' : 'gray') as Tone }))
  extra.forEach((x) => people.push({ id: x, sub: contacts.find((c) => c.id === x)?.title ?? '', tag: 'Added', tone: 'blue' }))
  // Items always add up to the deal value: plan + extras - multi-year discount.
  const onboarding = main ? 4000 : Math.round(deal.value * 0.08)
  const support = main ? 2880 : Math.round(deal.value * 0.06)
  const discount = main ? 2080 : Math.round(deal.value * 0.04)
  const plan = deal.value - onboarding - support + discount
  const per = annual ? 1 : 1 / 12
  const items = [['Business plan', main ? '120 seats × $30' : deal.type, plan * per], ['Onboarding package', 'One-time', onboarding * per], ['Priority support', 'Add-on', support * per], ['Multi-year discount', '10% · 3 years', -discount * per]] as const
  const doc = main ? 'DPA and an SSO addendum' : deal.stage === 'lead' || deal.stage === 'qualified' ? 'one-page overview' : 'final quote'

  const post = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    const isCall = /^(call|called)\b/i.test(t)
    log({ dealId: deal.id, kind: isCall ? 'call' : 'note', title: isCall ? 'Call logged' : 'Note', body: t })
    setText('')
    setView('Activity')
    setKind('All types')
  }
  const draftEmail = () => busyToast('Drafting email...', `To ${contact?.name} · ${main ? 'DPA + SSO addendum' : doc}`, () => setDraft({
    to: contact?.name ?? '', subject: `${deal.name}: next step`,
    body: `Hi ${first},\n\nThanks for the time this week. I am attaching the ${doc} so your team can review it before our call.\n\nIf everything looks right, we can close by ${deal.close}. Does tomorrow work for a quick check-in?\n\nBest,\n${brand.user}`,
  }))
  const closeAs = (s: 'won' | 'lost') => {
    moveDeal(deal.id, s)
    toast(s === 'won' ? 'Deal won 🎉' : 'Deal marked as lost', `${deal.name} · ${usd(deal.value)}`)
  }

  return (
    <Page
      title={deal.name} sub={`${co} · Deal #${deal.number}`}
      left={
        <div className="pill scroll-none flex h-36 max-w-full items-center overflow-x-auto p-1 text-13 font-medium">
          {flow.map((s, i) => {
            const at = flow.indexOf(deal.stage)
            const now = s === deal.stage
            return (
              <button key={s} type="button" aria-current={now ? 'step' : undefined} onClick={() => moveDeal(deal.id, s)} className={cx('flex h-full shrink-0 items-center gap-7 rounded-full px-13 whitespace-nowrap transition', now ? 'pill-dark' : 'text-body hover:bg-white/70')}>
                {!now && (i < at ? <Icon name="check" size={14} className="text-ok" /> : <span className="size-6 rounded-full bg-ink/20" />)}
                {s === 'won' ? 'Closed' : stageName(s)}
              </button>
            )
          })}
        </div>
      }
      actions={<>
        <Button icon="share" onClick={() => { navigator.clipboard?.writeText(location.href).catch(() => {}); toast('Link copied', 'Anyone on the team can open it') }}>Share</Button>
        <Button icon="close" disabled={deal.stage === 'lost'} onClick={() => closeAs('lost')}>Mark lost</Button>
        <Button dark icon="cup" disabled={deal.stage === 'won'} onClick={() => closeAs('won')}>{deal.stage === 'won' ? 'Won' : 'Mark as won'}</Button>
      </>}
    >
      <div className="grid gap-16 lg:h-full lg:grid-cols-[895fr_401fr]">
        <div className="flex min-h-0 flex-col gap-14">
          <div className="grid shrink-0 grid-cols-1 gap-15 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon="dollar" label="Deal value" value={usd(deal.value)} sub={main ? 'ARR · 120 seats' : deal.type} />
            <Stat icon="target" label="Probability" value={`${deal.prob}%`} sub={`Weighted ${usd((deal.value * deal.prob) / 100)}`} />
            <Stat icon="calendar" label="Expected close" value={deal.close} sub={deal.stage === 'won' ? 'Closed' : main ? 'in 3 days' : 'on track'} />
            <Stat avatar={deal.ownerId} label="Owner" value={personName(deal.ownerId)} sub="Account executive" />
          </div>
          <Card className="flex min-h-0 flex-1 flex-col p-18 pt-16">
            <div className="flex flex-wrap items-center justify-between gap-8"><Tabs size="sm" items={views} value={view} onChange={setView} />{view === 'Activity' && <Select size="sm" icon="filter" value={kind} options={kinds} onChange={setKind} />}</div>
            <form onSubmit={post} className="tile-solid mt-14 flex h-54 shrink-0 items-center gap-10 rounded-full! pr-8 pl-18">
              <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Log activity" placeholder={`Log a call, add a note, or ask ${brand.assistant} to draft a reply...`} className="min-w-0 flex-1 bg-transparent text-13 placeholder:text-mute" />
              <IconButton icon="clip" label="Attach file" size={34} onClick={() => { log({ dealId: deal.id, kind: 'file', title: 'Meeting-notes.pdf', body: 'Added from your computer · 96 KB' }); toast('File attached', 'See the Files tab') }} />
              <IconButton icon="sparkles" label="Suggest a note" size={34} onClick={() => setText(`${first} asked for the ${doc}. Follow up before ${deal.close}.`)} />
              <IconButton icon="arrowUp" label="Post" type="submit" dark size={36} disabled={!text.trim()} className="disabled:opacity-100!" />
            </form>
            <div className="scroll-thin -mr-8 mt-16 min-h-200 flex-1 overflow-y-auto pr-8">
              {list.map((a, i) => <ActivityRow key={a.id} a={a} last={i === list.length - 1} />)}
              {!list.length && <Empty icon="notes" title={`No ${view.toLowerCase()} yet`} body="Use the box above to log the first one." />}
            </div>
          </Card>
        </div>

        <div className="flex min-h-0 flex-col gap-14">
          <Card className="shrink-0 px-18 pt-16 pb-16">
            <div className="flex items-center gap-10"><span className="grid size-26 place-items-center rounded-full bg-ink text-white"><Icon name="sparkles" size={14} /></span><h2 className="flex-1 text-14 font-semibold">Next best step</h2><Badge tone="violet">{brand.assistant}</Badge></div>
            <p className="mt-12 text-13 leading-19 text-body">{deal.stage === 'won' ? `This deal is closed. Introduce ${first} to the onboarding team and book a kickoff in the first week.` : `Send the ${doc} to ${first} today. Deals at this stage close 2.3× faster when legal gets documents before the call.`}</p>
            <div className="mt-12 flex gap-10"><Button dark size="sm" icon="pen" onClick={draftEmail}>Draft email</Button><Button size="sm" icon="tasks" onClick={() => { addTask({ title: `Send the ${doc} to ${first}`, dealId: deal.id, priority: 'High', kind: 'email' }); toast('Task created', 'Due today · assigned to you') }}>Create task</Button></div>
          </Card>
          <Card className="shrink-0 px-18 pt-13 pb-13">
            <CardTitle right={<IconButton icon="plus" label="Add person" size={28} iconSize={14} onClick={() => setAdding(true)} />}>People on this deal</CardTitle>
            <ul className="mt-10 space-y-12">
              {people.map((p) => <li key={p.id} className="flex items-center gap-14"><Avatar id={p.id} size={29} /><Link to={`/contacts/${p.id}`} className="min-w-0 flex-1"><span className="block text-13 leading-16 font-semibold">{personName(p.id)}</span><span className="block truncate text-11 text-mute">{p.sub}</span></Link><Badge tone={p.tone}>{p.tag}</Badge></li>)}
            </ul>
          </Card>
          <Card className="flex min-h-0 flex-1 flex-col px-18 pt-16 pb-15">
            <CardTitle right={<button type="button" onClick={() => setAnnual(!annual)} title="Switch between annual and monthly" className="text-12 text-mute hover:text-ink">{annual ? 'Annual' : 'Monthly'}</button>}>Line items</CardTitle>
            <ul className="mt-8 flex flex-1 flex-col justify-around">
              {items.map(([a, b, v]) => <li key={a} className="flex items-center justify-between py-2"><span><span className="block text-13 leading-17 font-medium">{a}</span><span className="block text-11 text-mute">{b}</span></span><span className={cx('text-13 font-semibold', v < 0 && 'text-ok')}>{v < 0 ? `−${usd(-v)}` : usd(v)}</span></li>)}
            </ul>
            <p className="hairline mt-6 flex justify-between border-t pt-13 text-14 font-semibold"><span>Total</span><span className="text-16">{usd(deal.value * per)}</span></p>
            <dl className="well mt-14 space-y-2 px-14 py-9 text-12">
              <div className="flex justify-between"><dt className="text-mute">Payment terms</dt><dd className="font-medium">Net 30 · billed {annual ? 'annually' : 'monthly'}</dd></div>
              <div className="flex justify-between"><dt className="text-mute">Contract</dt><dd className="font-medium">{main ? <Link to="/quotes/Q-2026-118">3 years · auto-renews Jan 2030</Link> : '1 year · auto-renews'}</dd></div>
            </dl>
          </Card>
        </div>
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title="Draft email" sub={`Written by ${brand.assistant}, edit before sending.`} width={560}>
        {draft && (
          <form className="space-y-12" onSubmit={(e) => { e.preventDefault(); log({ dealId: deal.id, kind: 'email', title: `Email to ${draft.to}`, body: draft.subject }); setDraft(null); toast(`Sent to ${first}`, 'Logged on the timeline') }}>
            <Field label="To"><input className="field" value={draft.to} readOnly /></Field>
            <Field label="Subject"><input required className="field" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></Field>
            <Field label="Message"><textarea required rows={10} className="field resize-none leading-20" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></Field>
            <div className="flex justify-end gap-8"><Button onClick={() => setDraft(null)}>Discard</Button><Button dark type="submit" icon="plain">Send</Button></div>
          </form>
        )}
      </Modal>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a person" sub={co}>
        <div className="scroll-thin max-h-320 space-y-2 overflow-y-auto">
          {contacts.filter((c) => !people.some((p) => p.id === c.id)).map((c) => <button key={c.id} type="button" className="flex w-full items-center gap-12 rounded-12 p-8 text-left hover:bg-ink/5" onClick={() => { setExtra([...extra, c.id]); if (!deal.contactId) updateDeal(deal.id, { contactId: c.id }); setAdding(false); toast(`${c.name} added`, deal.name) }}><Avatar id={c.id} size={32} /><span><b className="block text-13 font-semibold">{c.name}</b><span className="text-12 text-mute">{c.title} · {companyName(c.companyId)}</span></span></button>)}
        </div>
        <button type="button" className="mt-12 text-13 font-medium" onClick={() => navigate('/contacts')}>Open all contacts →</button>
      </Modal>
    </Page>
  )
}
