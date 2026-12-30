import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { brand } from '@/brand'
import { Page } from '@/components/shell'
import { Avatar, AvatarStack, Badge, Button, Card, CardTitle, CheckBox, Empty, Icon, IconButton, Modal, SearchField, Spinner, type IconName } from '@/components/ui'
import { meetings, transcript } from '@/data/work'
import { cx, download, series, uid } from '@/lib/format'
import { personName, useCrm } from '@/store'

export function MeetingsList() {
  const [q, setQ] = useState('')
  const rows = meetings.filter((m) => m.title.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Meetings" sub={`${meetings.length} recordings this week`} left={<SearchField value={q} onChange={setQ} placeholder="Search recordings..." className="w-240" />}>
      <div className="grid auto-rows-min gap-16 md:grid-cols-2 lg:h-full">
        {rows.map((m) => <Link key={m.id} to={`/meetings/${m.id}`} className="glass flex items-center gap-12 p-14 sm:gap-18 sm:p-18 transition hover:brightness-[1.03]">
          <span className="relative flex h-72 w-110 shrink-0 sm:h-96 sm:w-170 overflow-hidden rounded-14 bg-ink">{m.people.map((p) => <img key={p} src={`/avatars/${p}.jpg`} alt="" className="h-full min-w-0 flex-1 object-cover opacity-80" />)}<span className="absolute inset-0 m-auto grid size-34 place-items-center rounded-full bg-white/90"><Icon name="play" size={15} /></span></span>
          <span className="min-w-0 flex-1"><b className="block truncate text-15 font-semibold tracking-[-.02em]">{m.title}</b><span className="text-12 text-mute">{m.when} · {m.mins} min</span><span className="mt-12 flex items-center justify-between"><AvatarStack ids={m.people} size={26} /><Badge dot tone={m.sentiment > 70 ? 'green' : 'yellow'}>{m.sentiment > 70 ? 'Positive' : 'Mixed'} · {m.sentiment}%</Badge></span></span>
        </Link>)}
      </div>
    </Page>
  )
}

const tabs = ['Summary', 'Transcript', 'Highlights', 'Comments'] as const
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const updates: { id: string; icon: IconName; label: string; from: string; to: string }[] = [
  { id: 'stage', icon: 'pipeline', label: 'Deal stage', from: 'Qualified', to: 'Proposal' },
  { id: 'amount', icon: 'dollar', label: 'Amount', from: '$57,600', to: '$86,400' },
  { id: 'close', icon: 'calendar', label: 'Close date', from: 'Jan 31', to: 'Feb 14' },
]
const talk: [string, number, number][] = [['Karim', 48, 0.94], ['Leo', 37, 0.5], ['Clara', 15, 0.2]]
const answers: [RegExp, string][] = [
  [/price|pricing|cost|720/i, 'Karim said a two-year term works if the seat price stays under $720. Leo promised one-year and two-year pricing by Friday.'],
  [/sso|scim|security|soc/i, 'SSO and SCIM are blockers for the Atlas security team. SCIM can be added at no cost on a two-year term, and they want the SOC 2 report.'],
  [/next|step|todo|action/i, 'Three next steps: send the two-year pricing proposal, share the SOC 2 report and SSO docs, and book the security review call.'],
  [/hubline|competitor/i, 'Hubline came up once, about reporting. Karim said the December release covers what they need.'],
]

export function MeetingPage() {
  const { id } = useParams()
  const { toast, busyToast, appliedUpdates, set, addTask, tasks, updateDeal } = useCrm()
  const navigate = useNavigate()
  const m = meetings.find((x) => x.id === id)
  const total = (m?.mins ?? 42) * 60 + 10
  const [tab, setTab] = useState<(typeof tabs)[number]>('Summary')
  const [t, setT] = useState(1086)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1.5)
  const [cc, setCc] = useState(false)
  const [q, setQ] = useState('')
  const [marks, setMarks] = useState(() => new Set(transcript.filter((l) => l.highlight).map((l) => l.id)))
  const [comments, setComments] = useState([{ id: 'c1', who: 'marcus', text: 'Great handling of the SCIM ask at 17:20.' }])
  const [comment, setComment] = useState('')
  const [asking, setAsking] = useState(false)
  const [chat, setChat] = useState<{ q: string; a: string | null }[]>([])
  const [question, setQuestion] = useState('')
  const player = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const wave = useMemo(() => series(77, 110, 0.12, 1), [])

  useEffect(() => {
    if (!playing) return
    const h = setInterval(() => setT((x) => Math.min(total, x + 0.25 * rate)), 250)
    return () => clearInterval(h)
  }, [playing, rate, total])
  useEffect(() => { if (t >= total) setPlaying(false) }, [t, total])
  const current = [...transcript].reverse().find((l) => l.t <= t)
  useEffect(() => {
    if (!playing || !current) return
    const el = list.current?.querySelector<HTMLElement>(`[data-l="${current.id}"]`)
    if (el && list.current) list.current.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' })
  }, [current?.id, playing]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!m) return <Page title="Meeting not found"><Card className="h-full"><Empty icon="video" title="No such recording" body="Open the meetings list to pick another one." /></Card></Page>
  const lines = transcript.filter((l) => (tab !== 'Highlights' || marks.has(l.id)) && l.text.toLowerCase().includes(q.toLowerCase()))
  const allDone = updates.every((u) => appliedUpdates.includes(u.id))
  const apply = (ids: string[]) => busyToast('Updating deal...', 'Atlas Freight · 120 seats', () => {
    if (ids.includes('amount')) updateDeal('atlas-seats', { value: 86400 })
    if (ids.includes('close')) updateDeal('atlas-seats', { close: 'Feb 14' })
    set({ appliedUpdates: [...new Set([...useCrm.getState().appliedUpdates, ...ids])] })
    toast('CRM updated', `${ids.length} ${ids.length === 1 ? 'field' : 'fields'} changed`)
  }, 900)
  const booked = tasks.some((x) => x.title === 'Book security review call')
  const next = [['Send 2-year pricing proposal', 'Leo Brandt · Fri', true], ['Share SOC 2 report & SSO docs', 'Clara Weiss · Wed', true], ['Book security review call', `${brand.user} · next week`, booked]] as const
  const ask = (text: string) => {
    if (!text.trim()) return
    setQuestion('')
    setChat((c) => [...c, { q: text, a: null }])
    const a = answers.find(([re]) => re.test(text))?.[1] ?? 'That did not come up in this call. Try asking about pricing, security or next steps.'
    setTimeout(() => setChat((c) => c.map((x, i) => (i === c.length - 1 ? { ...x, a } : x))), 900)
  }

  return (
    <Page title={m.title} sub={`${m.when} · ${m.mins} min · ${m.people.length} participants`} tabs={tabs} tab={tab} onTab={setTab}
      actions={<><Button icon="arrowLeft" onClick={() => navigate('/meetings')}>Meetings</Button><Button icon="share" onClick={() => { navigator.clipboard?.writeText(`${location.href}?t=${Math.floor(t)}`).catch(() => {}); toast('Clip link copied', `Starts at ${clock(t)}`) }}>Share clip</Button><Button icon="download" onClick={() => { download('transcript.txt', transcript.map((l) => `[${clock(l.t)}] ${personName(l.who)}: ${l.text}`).join('\n'), 'text/plain'); toast('Transcript exported') }}>Export</Button><Button dark icon="sparkles" onClick={() => setAsking(true)}>Ask about this call</Button></>}>
      <div className="grid gap-16 lg:h-full lg:grid-cols-[873fr_425fr]">
        <div className="flex min-h-0 flex-col gap-16">
          <div ref={player} className="shrink-0 rounded-24 bg-[#0d0e13] p-14 text-white shadow-[0_.8rem_2rem_-.5rem_rgb(20_20_40/.45)] lg:h-341">
            <div className="grid h-150 gap-12 sm:h-213" style={{ gridTemplateColumns: `repeat(${m.people.length}, minmax(0, 1fr))` }}>
              {m.people.map((p) => {
                const live = current?.who === p || (!m.people.includes(current?.who ?? '') && p === m.people[0])
                return <div key={p} className={cx('relative overflow-hidden rounded-14 transition', live && 'outline-2 outline-[#a9c4ff]')}><img src={`/avatars/${p}.jpg`} alt={personName(p)} className="size-full object-cover object-[50%_25%]" /><span className="absolute bottom-8 left-8 rounded-8 bg-black/45 px-8 py-3 text-11 font-medium">{personName(p)}</span><span className={cx('absolute top-9 right-9 grid size-25 place-items-center rounded-full', live ? 'bg-[#8fb2ff]' : 'bg-black/55')}><Icon name={live ? 'soundwave' : 'micOff'} size={13} /></span></div>
              })}
            </div>
            <div className="mt-12 rounded-14 bg-white/12 px-14 pt-11 pb-10">
              <button type="button" aria-label="Seek" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX) setT(Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * total))) }} onKeyDown={(e) => { if (e.key === 'ArrowRight') setT((x) => Math.min(total, x + 10)); if (e.key === 'ArrowLeft') setT((x) => Math.max(0, x - 10)) }} className="relative flex h-26 w-full items-end gap-2">
                {wave.map((h, i) => <span key={i} className="flex-1 rounded-t-[.1rem] bg-white" style={{ height: `${h * 88}%`, opacity: i / wave.length <= t / total ? 1 : 0.3 }} />)}
                <span className="absolute inset-y-0 w-px bg-white" style={{ left: `${(t / total) * 100}%` }} />
              </button>
              <div className="mt-9 flex items-center gap-12 text-13">
                <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="grid size-34 place-items-center rounded-full bg-white text-ink active:scale-95"><Icon name={playing ? 'pause' : 'play'} size={16} /></button>
                <span className="num">{clock(t)} / {clock(total)}</span>
                {cc && <span className="min-w-0 flex-1 truncate text-12 text-white/70">{current?.text}</span>}
                <span className="ml-auto flex gap-10 text-11 font-semibold"><button type="button" aria-label="Playback speed" onClick={() => setRate(rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1)} className="h-24 rounded-full bg-white/18 px-10">{rate}×</button><button type="button" aria-pressed={cc} onClick={() => setCc(!cc)} className={cx('h-24 rounded-full px-10', cc ? 'bg-white text-ink' : 'bg-white/18')}>CC</button><button type="button" aria-label="Full screen" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else player.current?.requestFullscreen().catch(() => {}) }}><Icon name="fullscreen" size={18} /></button></span>
              </div>
            </div>
          </div>
          <Card className="flex min-h-300 flex-1 flex-col px-20 pt-16 lg:min-h-0">
            {tab === 'Comments' ? <>
              <CardTitle sub={`${comments.length}`}>Comments</CardTitle>
              <ul className="scroll-thin mt-12 flex-1 space-y-12 overflow-y-auto">{comments.map((c) => <li key={c.id} className="flex gap-12 text-13"><Avatar id={c.who} size={28} /><span><b className="block font-semibold">{personName(c.who)}</b><span className="text-body">{c.text}</span></span></li>)}</ul>
              <form className="mb-16 flex gap-8" onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; setComments([...comments, { id: uid(), who: 'me', text: comment.trim() }]); setComment('') }}><input className="field rounded-full!" placeholder="Add a comment..." aria-label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} /><Button dark type="submit">Post</Button></form>
            </> : <>
              <CardTitle right={<SearchField size="sm" value={q} onChange={setQ} placeholder="Search transcript" className="w-160 px-10!" />}>{tab === 'Highlights' ? 'Highlights' : 'Transcript'}</CardTitle>
              <div ref={list} className="scroll-none relative mt-6 min-h-0 flex-1 overflow-y-auto pb-12">
                {lines.map((l) => <div key={l.id} data-l={l.id} className={cx('group flex gap-12 rounded-10 px-8 py-6 transition-colors duration-500', current?.id === l.id ? 'bg-[#ffeec4]/80' : 'hover:bg-white/30')}>
                  <Avatar id={l.who} size={24} className="mt-2" /><button type="button" onClick={() => setT(l.t)} className="min-w-0 flex-1 text-left"><span className="flex items-center gap-8 text-12 leading-17 font-semibold">{personName(l.who)}<span className="num text-11 font-normal text-faint">{clock(l.t)}</span>{marks.has(l.id) && <Badge tone="yellow" className="h-17!"><Icon name="star" size={10} />Highlight</Badge>}</span><span className="block text-13 leading-19 text-body">{l.text}</span></button>
                  <button type="button" aria-label={marks.has(l.id) ? 'Remove highlight' : 'Highlight'} onClick={() => { const n = new Set(marks); if (!n.delete(l.id)) n.add(l.id); setMarks(n) }} className="self-center text-mute opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Icon name="star" size={14} /></button>
                </div>)}
                {!lines.length && <p className="py-30 text-center text-13 text-mute">Nothing found.</p>}
              </div>
            </>}
          </Card>
        </div>

        <Card className="scroll-none flex flex-col px-20 pt-20 pb-20 lg:overflow-y-auto">
          <div className="flex items-center gap-10"><span className="grid size-30 place-items-center rounded-10 bg-ink text-white"><Icon name="sparkles" size={16} /></span><h2 className="flex-1 text-15 font-semibold tracking-[-.02em]">AI recap</h2><Badge dot tone="green" className="bg-transparent!">Positive · {m.sentiment}%</Badge></div>
          <ul className="mt-14 space-y-8 text-13 leading-17 text-body">{['Atlas wants to expand from 80 to 120 seats in Q1.', 'SSO + SCIM are blockers for their security review.', 'Open to a 2-year term if the seat price stays below $720.', 'Competitor Hubline was mentioned once, on reporting.'].map((x) => <li key={x} className="flex gap-9"><span className="mt-6 size-4 shrink-0 rounded-full bg-ink/45" />{x}</li>)}</ul>
          <h3 className="mt-28 text-13 font-semibold">Next steps</h3>
          <ul className="mt-12 space-y-13">{next.map(([a, b, done]) => <li key={a} className="flex items-center gap-10"><CheckBox on={done} label={a} onChange={() => { if (!done) { addTask({ title: a, due: 'This week', dealId: 'atlas-seats', kind: 'meeting' }); toast('Task created', a) } else navigate('/tasks') }} /><span className="flex-1"><span className="block text-13 leading-16 font-medium">{a}</span><span className="text-11 text-faint">{b}</span></span><span className={cx('text-11 font-medium', done ? 'text-ok' : 'text-body')}>{done ? 'Task created' : 'Suggest'}</span></li>)}</ul>
          <h3 className="mt-26 text-13 font-semibold">Suggested CRM updates</h3>
          <ul className="mt-10 space-y-8">{updates.map((u) => { const on = appliedUpdates.includes(u.id); return <li key={u.id}><button type="button" disabled={on} onClick={() => apply([u.id])} className="well flex h-37 w-full items-center gap-10 px-11 text-13 enabled:hover:bg-white/40"><Icon name={u.icon} size={15} /><span className="flex-1 text-left font-medium">{u.label}</span><span className="text-12 text-faint line-through">{u.from}</span><span className="text-faint">→</span><b className="font-semibold">{u.to}</b>{on && <Icon name="check" size={14} className="text-ok" />}</button></li> })}</ul>
          <h3 className="mt-24 text-13 font-semibold">Talk time</h3>
          <div className="mt-10 flex h-8 gap-3">{talk.map(([n, v, a]) => <span key={n} className="rounded-full" style={{ flex: v, background: `rgb(36 24 44 / ${a})` }} />)}</div>
          <p className="mt-9 flex gap-14 text-11 text-mute">{talk.map(([n, v, a]) => <span key={n} className="flex items-center gap-5"><span className="size-7 rounded-full" style={{ background: `rgb(36 24 44 / ${a})` }} />{n} {v}%</span>)}</p>
          <div className="mt-auto flex gap-12 pt-24"><Button dark icon="check" className="flex-1" disabled={allDone} onClick={() => apply(updates.map((u) => u.id).filter((x) => !appliedUpdates.includes(x)))}>{allDone ? 'All updates applied' : 'Apply all updates'}</Button><Button icon="pen" onClick={() => navigate('/deals/atlas-seats')}>Review</Button></div>
        </Card>
      </div>
      <Modal open={asking} onClose={() => setAsking(false)} title="Ask about this call" sub="Demo answers based on the transcript.">
        <div className="scroll-thin max-h-300 space-y-12 overflow-y-auto text-13">{chat.map((c, i) => <div key={i} className="space-y-8"><p className="ml-auto w-fit max-w-[85%] rounded-14 bg-ink px-12 py-8 text-white">{c.q}</p><p className="w-fit max-w-[90%] rounded-14 bg-ink/5 px-12 py-8 leading-19">{c.a ?? <Spinner size={13} />}</p></div>)}</div>
        {!chat.length && <div className="flex flex-wrap gap-8">{['What did they say about pricing?', 'What are the security blockers?', 'What are the next steps?'].map((x) => <Button key={x} size="sm" onClick={() => ask(x)}>{x}</Button>)}</div>}
        <form className="mt-14 flex gap-8" onSubmit={(e) => { e.preventDefault(); ask(question) }}><input className="field rounded-full!" aria-label="Question" placeholder="Ask anything..." value={question} onChange={(e) => setQuestion(e.target.value)} /><IconButton dark icon="arrowUp" label="Ask" type="submit" size={40} /></form>
      </Modal>
    </Page>
  )
}
