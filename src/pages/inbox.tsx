import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, Disc, Empty, Icon, IconButton, MenuItem, Popover, Tabs, type IconName } from '@/components/ui'
import { convoCompany, stageName, stages } from '@/data/crm'
import { cx, usd } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

const filters = ['All', 'Unread', 'Mentions'] as const
const recent: [IconName, string, string][] = [['phoneCall', 'Call · 24 min', 'Dec 16'], ['inbox', 'Email opened 3 times', 'Dec 15'], ['tag', 'Stage moved to Negotiating', 'Dec 14'], ['calendar', 'Demo with ops team', 'Dec 12'], ['copy', 'Proposal sent', 'Dec 10']]

export default function Inbox() {
  const { conversations, updateConversation, sendMessage, set, toast, deals, contacts, addEvent } = useCrm()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const [starredOnly, setStarredOnly] = useState(false)
  const [id, setId] = useState(conversations[0]?.id)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [text, setText] = useState('')
  const thread = useRef<HTMLDivElement>(null)
  const list = conversations.filter((c) => (filter === 'All' || (filter === 'Unread' ? c.unread : c.mention)) && (!starredOnly || c.starred))
  const c = conversations.find((x) => x.id === id) ?? conversations[0]
  const count = c?.messages.reduce((n, g) => n + g.items.length, 0)
  const sent = useRef(count)
  useEffect(() => {
    // Only jump to the end after sending, so opening a thread starts at the top.
    if (count && sent.current && count > sent.current) thread.current?.scrollTo({ top: thread.current.scrollHeight, behavior: 'smooth' })
    sent.current = count
  }, [count])
  const unread = conversations.filter((x) => x.unread).length

  if (!c) return <Page title="Inbox" sub="All clear"><Card className="h-full"><Empty icon="inbox" title="Inbox zero" body="Reset the demo data in Settings to bring messages back." /></Card></Page>
  const person = contacts.find((p) => p.id === c.contactId)
  const name = personName(c.contactId)
  const first = name.split(' ')[0]
  const company = convoCompany[c.id]
  const deal = deals.find((d) => d.id === c.dealId)
  const step = deal ? Math.max(0, stages.findIndex((s) => s.id === deal.stage)) : 0
  const main = c.id === 'c1'
  const send = () => {
    if (!text.trim()) return
    sendMessage(c.id, text.trim())
    toast(`Sent to ${first}`, /invite/i.test(text) ? 'Invite attached' : undefined)
    setText('')
  }
  const remove = () => {
    const rest = conversations.filter((x) => x.id !== c.id)
    set({ conversations: rest })
    setId(rest[0]?.id)
    toast('Conversation deleted', c.subject)
  }
  const book = () => { addEvent({ title: `Call with ${name}`, sub: company, date: '2026-12-18', start: 13 * 60, end: 13 * 60 + 30, color: 'blue', calendar: 'Customers', people: [c.contactId, 'me'] }); toast('Added to calendar', 'Fri, Dec 18 · 13:00') }

  return (
    <Page title="Inbox" sub={`${unread + 21} unread · ${unread} need a reply today`}>
      <div className="grid gap-15 lg:h-full lg:grid-cols-[374fr_611fr_301fr]">
        <Card className={cx('flex min-h-0 flex-col p-13', mobileOpen && 'hidden lg:flex')}>
          <div className="flex shrink-0 items-center justify-between px-3"><Tabs size="sm" items={filters} value={filter} onChange={setFilter} /><IconButton icon="filter" label={starredOnly ? 'Show all' : 'Show starred only'} size={34} iconSize={15} className={cx(starredOnly && 'bg-ink! text-white')} onClick={() => setStarredOnly(!starredOnly)} /></div>
          <ul className="scroll-none -mx-4 mt-8 flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-4 pb-4">
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" aria-current={x.id === c.id} onClick={() => { setId(x.id); setMobileOpen(true); setText(''); updateConversation(x.id, { unread: x.id === c.id ? x.unread : false }) }} className={cx('flex w-full gap-13 rounded-16 px-12 py-9 text-left transition', x.id === c.id ? 'tile-solid' : 'hover:bg-white/35')}>
                  <Avatar id={x.contactId} size={31} className="mt-1" />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between text-13 leading-18 font-semibold">{personName(x.contactId)}<span className="text-11 font-normal text-faint">{x.time}</span></span>
                    <span className="flex items-center justify-between text-13 leading-18"><span className="truncate">{x.subject}</span>{x.unread && <span className="size-7 rounded-full bg-ink" />}{!x.unread && x.starred && <Icon name="star" size={12} />}</span>
                    <span className="block truncate text-12 leading-18 text-mute">{x.messages.at(-1)!.items.at(-1)!.body[0]}</span>
                    <span className="mt-2 flex gap-8"><Badge className={x.id === c.id ? 'bg-ink/5!' : ''}>{convoCompany[x.id]}</Badge>{x.dealLabel && <Badge tone="violet">{x.dealLabel}</Badge>}</span>
                  </span>
                </button>
              </li>
            ))}
            {!list.length && <Empty icon="inbox" title="Nothing here" body="No messages match this filter." />}
          </ul>
        </Card>

        <Card className={cx('flex min-h-[70vh] flex-col lg:min-h-0', !mobileOpen && 'hidden lg:flex')}>
          <header className="hairline flex shrink-0 items-center gap-10 border-b px-20 py-15">
            <IconButton icon="arrowLeft" label="Back" className="lg:hidden" onClick={() => setMobileOpen(false)} />
            <div className="min-w-0 flex-1"><h2 className="truncate text-15 leading-20 font-semibold tracking-[-.02em]">{c.subject}</h2><p className="truncate text-12 text-mute">{c.participants}</p></div>
            <IconButton icon="star" label={c.starred ? 'Unstar' : 'Star'} className={cx(c.starred && 'bg-ink! text-white')} onClick={() => updateConversation(c.id, { starred: !c.starred })} />
            <Popover trigger={({ toggle }) => <IconButton icon="clock" label="Snooze" onClick={toggle} />}>{['Later today', 'Tomorrow, 9:00', 'Next Monday'].map((s) => <MenuItem key={s} icon="clock" onClick={() => { updateConversation(c.id, { unread: false, time: 'Snoozed' }); toast('Snoozed', s) }}>{s}</MenuItem>)}</Popover>
            <IconButton icon="trash" label="Delete" onClick={remove} />
          </header>
          <div ref={thread} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-20 pt-16 pb-12">
            {c.messages.map((g, gi) => (
              <div key={gi}>
                {g.day && (gi > 0 || c.viewed) && <div className="my-14 flex items-center gap-14 text-11 text-mute"><span className="h-px flex-1 bg-ink/8" />{g.day}<span className="h-px flex-1 bg-ink/8" /></div>}
                {g.day && c.viewed && <p className="well mb-14 inline-flex h-24 items-center gap-8 rounded-full! px-12 text-11 text-mute"><Icon name="eye" size={13} />{c.viewed}<span className="text-faint">08:55</span></p>}
                {g.items.map((m) => (
                  <article key={m.id} className="mb-16 flex gap-13">
                    <Avatar id={m.fromId} size={29} />
                    <div className="min-w-0 flex-1">
                      <p className="text-13 leading-17 font-semibold">{personName(m.fromId)}<span className="ml-9 text-11 font-normal text-faint">{m.when}</span></p>
                      <div className="tile mt-5 space-y-6 px-14 py-11 text-13 leading-20 text-body">{m.body.map((b, i) => <p key={i}>{b}</p>)}</div>
                      {m.file && <button type="button" onClick={() => toast('Download started', m.file!.name)} className="tile mt-10 flex items-center gap-11 py-8 pr-18 pl-9 text-left hover:bg-white/70"><span className="grid size-34 place-items-center rounded-10 bg-ink/6"><Icon name="copy" size={16} /></span><span><b className="block text-13 leading-16 font-semibold">{m.file.name}</b><span className="text-11 text-mute">{m.file.meta}</span></span></button>}
                    </div>
                  </article>
                ))}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-10"><span className="text-11 text-faint">Suggested</span>{c.suggestions.map((s) => <Button key={s} size="sm" onClick={() => setText(s)}>{s}</Button>)}</div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send() }} className="tile-solid m-15 mt-0 shrink-0 rounded-20! border border-transparent p-12 focus-within:border-ink/20">
            <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }} placeholder={`Reply to ${first}...`} aria-label={`Reply to ${first}`} className="block w-full resize-none bg-transparent px-4 text-13 leading-19 placeholder:text-faint" />
            <div className="flex items-center gap-14 pl-6 text-body">
              <button type="button" aria-label="Attach file" title="Attach file" onClick={() => toast('File attached', 'legal-checklist.pdf')}><Icon name="clip" size={16} /></button>
              <button type="button" aria-label="Insert meeting slot" title="Insert meeting slot" onClick={() => setText((t) => `${t}${t ? ' ' : ''}Does Tuesday at 10:00 work?`)}><Icon name="calendar" size={16} /></button>
              <button type="button" aria-label="Insert quote link" title="Insert quote link" onClick={() => setText((t) => `${t}${t ? ' ' : ''}Here is the quote: Q-2026-118.`)}><Icon name="dollar" size={16} /></button>
              <span className="ml-auto hidden text-11 text-faint sm:block">Send with ⌘ ↵</span>
              <Button dark type="submit" size="sm" icon="plain" className="px-15! text-13!">Send</Button>
            </div>
          </form>
        </Card>

        <div className={cx('min-h-0 flex-col gap-14 lg:flex', mobileOpen ? 'flex' : 'hidden')}>
          <Card className="shrink-0 p-16 text-center">
            <Avatar id={c.contactId} size={60} className="mx-auto border-[.18rem] border-white shadow-[0_.2rem_.8rem_rgb(70_80_140/.16)]" />
            <Link to={person ? `/contacts/${person.id}` : '/contacts'} className="mt-7 block text-15 font-semibold tracking-[-.02em]">{name}</Link>
            <p className="text-12 text-mute">{main ? 'Head of Operations' : person?.title ?? 'Account executive'} · {company}</p>
            <div className="mt-12 flex justify-center gap-10"><IconButton icon="phone" label="Call" onClick={() => toast(`Calling ${first}...`, person?.phone)} /><IconButton icon="video" label="Video call" onClick={() => navigate('/meetings/atlas-renewal')} /><IconButton icon="calendar" label="Book" onClick={book} /></div>
          </Card>
          {deal && <Card className="shrink-0 px-17 pt-15 pb-15">
            <div className="flex items-center justify-between"><h2 className="text-14 font-semibold">Open deal</h2><Badge tone={deal.stage === 'won' ? 'green' : 'pink'}>{deal.stage === 'negotiation' ? 'Negotiating' : stageName(deal.stage)}</Badge></div>
            <Link to={`/deals/${deal.id}`} className="mt-11 block text-13 font-semibold">{main ? 'Northwind Q1 rollout' : deal.name}</Link>
            <p className="mt-4 flex items-baseline gap-8"><span className="text-22 font-semibold tracking-[-.035em]">{usd(deal.value)}</span><span className="text-11 text-mute">ARR · close {main ? 'Jan 15' : deal.close}</span></p>
            <div className="mt-10 flex gap-5">{stages.map((s, i) => <span key={s.id} className={cx('h-4 flex-1 rounded-full', i === (main && step === 3 ? 2 : step) ? 'bg-ink' : 'bg-ink/10')} />)}</div>
            <p className="mt-10 flex justify-between text-11 text-mute"><span>Stage {main && step === 3 ? 3 : step + 1} of 5</span><span>{main && step === 3 ? 70 : deal.prob}% probability</span></p>
          </Card>}
          <Card className="flex min-h-0 flex-1 flex-col px-17 pt-16 pb-16">
            <h2 className="text-14 font-semibold">Recent activity</h2>
            <ul className="mt-6 flex flex-1 flex-col justify-around">{recent.map(([i, t, d]) => <li key={t} className="flex items-center gap-11 text-12"><Disc icon={i} size={28} /><span className="flex-1 truncate font-medium">{main || i !== 'tag' || !deal ? t : `Stage moved to ${stageName(deal.stage)}`}</span><span className="text-11 text-mute">{d}</span></li>)}</ul>
            <div className="well mt-14 px-13 py-11"><p className="text-10 tracking-[.05em] text-mute">NEXT STEP</p><p className="mt-3 text-13 font-semibold">{main ? 'Kickoff with legal · Tue, Dec 22' : `Reply to ${first} · today`}</p><p className="text-12 leading-16 text-mute">{main ? 'Send invite and the legal checklist before Monday.' : `Keep the ${deal ? companyName(deal.companyId) : company} thread moving.`}</p></div>
          </Card>
        </div>
      </div>
    </Page>
  )
}
