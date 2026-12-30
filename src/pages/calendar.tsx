import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '@/components/shell'
import { Avatar, AvatarStack, Button, Card, CardTitle, Field, Icon, IconButton, Modal, Popover, Select, Tabs, useClosePopover } from '@/components/ui'
import type { CalEvent, EventColor } from '@/data/types'
import { cx } from '@/lib/format'
import { personName, useCrm } from '@/store'

const views = ['Day', 'Week', 'Month'] as const
const cals = ['All calendars', 'Customers', 'Internal', 'Personal'] as const
/** The demo data is set in this week. */
const TODAY = '2026-12-16'
const NOW = 12 * 60 + 20
const [START, END] = [8 * 60, 18 * 60]
const palette: Record<EventColor, { bg: string; bar: string; fg: string }> = {
  gray: { bg: 'rgb(238 243 247 / .86)', bar: '#6b7280', fg: '#2b2d38' },
  violet: { bg: 'rgb(234 226 254 / .92)', bar: '#6d4fa8', fg: '#5b2fa8' },
  blue: { bg: 'rgb(214 233 254 / .92)', bar: '#4a78b8', fg: '#1f4f9c' },
  green: { bg: 'rgb(211 247 224 / .92)', bar: '#3c8f64', fg: '#1b6b43' },
  yellow: { bg: 'rgb(255 238 196 / .92)', bar: '#a88a45', fg: '#7a5a12' },
  pink: { bg: 'rgb(255 222 238 / .92)', bar: '#a65a7c', fg: '#a02860' },
}
const parse = (s: string) => new Date(`${s}T12:00`)
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const add = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
const monday = (s: string) => add(s, -((parse(s).getDay() + 6) % 7))
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const fmt = (s: string, o: Intl.DateTimeFormatOptions) => parse(s).toLocaleDateString('en-US', o)
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const pad = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

function EventDetails({ e, onMove }: { e: CalEvent; onMove: () => void }) {
  const { toast, removeEvent } = useCrm()
  const navigate = useNavigate()
  const close = useClosePopover()
  return (
    <div className="p-11">
      <p className="flex items-center gap-9 text-15 font-semibold tracking-[-.02em]"><span className="size-9 rounded-4" style={{ background: palette[e.color].bar }} /><span className="flex-1">{e.title}</span><button type="button" aria-label="Delete event" onClick={() => { close(); removeEvent(e.id); toast('Event deleted', e.title) }} className="text-mute hover:text-bad"><Icon name="trash" size={14} /></button></p>
      <p className="mt-2 pl-18 text-12 text-mute">{fmt(e.date, { weekday: 'short', month: 'short', day: 'numeric' })} · {hm(e.start)} – {hm(e.end)}</p>
      {e.video && <p className="hairline mt-11 flex items-center gap-9 border-t pt-11 text-13"><Icon name="video" size={15} />Video call · {e.video}</p>}
      {!e.video && e.sub && <p className="hairline mt-11 border-t pt-11 text-13">{e.sub}</p>}
      {e.people.length > 0 && <div className="mt-10 flex items-center gap-10"><AvatarStack ids={e.people} size={26} /><span><span className="block text-13 leading-16 font-medium">{e.people.map(personName).join(', ')}</span><span className="text-11 text-mute">{e.people.length} going · agenda attached</span></span></div>}
      <div className="mt-13 grid grid-cols-2 gap-8"><Button size="sm" dark icon="video" onClick={() => { close(); toast('Joining call', e.title); navigate('/meetings/atlas-renewal') }}>Join call</Button><Button size="sm" className="bg-ink/6!" onClick={() => { close(); onMove() }}>Reschedule</Button></div>
    </div>
  )
}

function EventBlock({ e, onMove }: { e: CalEvent; onMove: () => void }) {
  const c = palette[e.color]
  const pct = (m: number) => ((m - START) / (END - START)) * 100
  const long = e.end - e.start >= 75
  const time = `${hm(e.start)}–${hm(e.end)}`
  return (
    <div className="absolute right-[2%] left-[3.5%] *:size-full" style={{ top: `calc(${pct(Math.max(e.start, START))}% + .12rem)`, height: `calc(${pct(Math.min(e.end, END)) - pct(Math.max(e.start, START))}% - .3rem)` }}>
      <Popover align="start" width={300} trigger={({ open, toggle }) => (
        <button type="button" onClick={toggle} className={cx('relative h-full w-full overflow-hidden rounded-8 pr-8 pl-10 text-left transition hover:brightness-[1.02]', open && 'outline-2 outline-ink')} style={{ background: c.bg, boxShadow: '0 .1rem .4rem rgb(70 80 140/.07)' }}>
          <span className="absolute inset-y-3 left-0 w-2 rounded-full" style={{ background: c.bar }} />
          <span className="absolute inset-x-10 top-6">
            <span className="block truncate text-12 leading-16 font-semibold" style={{ color: c.fg }}>{e.title}</span>
            <span className="block truncate text-11 leading-17" style={{ color: c.fg, opacity: 0.68 }}>{e.sub ? `${e.sub} · ${time}` : time}</span>
            {long && e.people.length > 0 && <span className="mt-3 block"><AvatarStack ids={e.people} size={17} overlap={4} /></span>}
          </span>
        </button>
      )}><EventDetails e={e} onMove={onMove} /></Popover>
    </div>
  )
}

const blank = { title: '', date: '2026-12-18', start: '11:00', end: '11:30', calendar: 'Customers' as CalEvent['calendar'], with: '' }

export default function Calendar() {
  const { events, addEvent, updateEvent, toast, contacts } = useCrm()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [cursor, setCursor] = useState(/^\d{4}-\d\d-\d\d$/.test(params.get('date') ?? '') ? params.get('date')! : TODAY)
  const [view, setView] = useState<(typeof views)[number]>('Week')
  const [cal, setCal] = useState<(typeof cals)[number]>('All calendars')
  const [form, setForm] = useState<(typeof blank & { id?: string }) | null>(null)
  const shown = events.filter((e) => cal === 'All calendars' || e.calendar === cal)
  const week = Array.from({ length: 5 }, (_, i) => add(monday(cursor), i))
  const days = view === 'Day' ? [cursor] : week
  const step = (n: number) => {
    if (view !== 'Month') return setCursor(add(cursor, view === 'Day' ? n : n * 7))
    const d = parse(`${cursor.slice(0, 7)}-01`)
    d.setMonth(d.getMonth() + n)
    setCursor(iso(d))
  }
  const range = view === 'Month' ? fmt(cursor, { month: 'long', year: 'numeric' }) : view === 'Day' ? fmt(cursor, { month: 'short', day: 'numeric', year: 'numeric' }) : `${fmt(week[0], { month: 'short', day: 'numeric' })} – ${week[4].slice(0, 7) === week[0].slice(0, 7) ? parse(week[4]).getDate() : fmt(week[4], { month: 'short', day: 'numeric' })}, ${week[4].slice(0, 4)}`
  const inWeek = events.filter((e) => week.includes(e.date) && e.calendar !== 'Personal').length
  const move = (e: CalEvent) => setForm({ id: e.id, title: e.title, date: e.date, start: pad(e.start), end: pad(e.end), calendar: e.calendar, with: e.people[0] ?? '' })
  const monthStart = `${cursor.slice(0, 7)}-01`
  const cells = Array.from({ length: 42 }, (_, i) => add(monday(monthStart), i))
  const weeksInMonth = cells.filter((d, i) => i % 7 === 0 && (i === 0 || d.slice(0, 7) === cursor.slice(0, 7))).length
  const save = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!form) return
    const start = toMin(form.start)
    const end = Math.max(start + 15, toMin(form.end))
    if (form.id) { updateEvent(form.id, { title: form.title, date: form.date, start, end, calendar: form.calendar }); toast('Event updated', `${fmt(form.date, { month: 'short', day: 'numeric' })} · ${hm(start)}`) }
    else { addEvent({ title: form.title, sub: form.with ? personName(form.with) : '', date: form.date, start, end, calendar: form.calendar, color: { Customers: 'blue', Internal: 'gray', Personal: 'violet' }[form.calendar] as EventColor, people: form.with ? [form.with, 'me'] : [] }); toast('Event created', form.title) }
    setCursor(form.date)
    setForm(null)
  }

  return (
    <Page title="Calendar" sub={`${fmt(cursor, { month: 'long', year: 'numeric' })} · ${inWeek} meetings this week`}
      left={<div className="flex items-center gap-6"><IconButton icon="left" label="Previous" size={36} iconSize={13} onClick={() => step(-1)} /><IconButton icon="right" label="Next" size={36} iconSize={13} onClick={() => step(1)} /><span className="mr-6 ml-2 text-14 font-semibold tracking-[-.02em] whitespace-nowrap">{range}</span><Button onClick={() => setCursor(TODAY)}>Today</Button></div>}
      actions={<><Tabs items={views} value={view} onChange={setView} /><Select icon="filter" value={cal} options={cals} onChange={setCal} /><Button dark icon="plus" onClick={() => setForm({ ...blank, date: cursor })}>New event</Button></>}>
      <div className="grid gap-17 lg:h-full lg:grid-cols-[993fr_304fr]">
        <Card className="flex min-h-600 flex-col overflow-hidden px-18 pt-17 pb-41 lg:min-h-0">
          {view === 'Month' ? (
            <><div className="grid shrink-0 grid-cols-7 pb-10 text-12 text-mute">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="px-8">{d}</span>)}</div>
              <div className="grid min-h-0 flex-1 grid-cols-7" style={{ gridTemplateRows: `repeat(${weeksInMonth}, minmax(0, 1fr))` }}>
                {cells.slice(0, weeksInMonth * 7).map((d) => {
                  const list = shown.filter((e) => e.date === d).sort((a, b) => a.start - b.start)
                  return <div key={d} className={cx('hairline min-w-0 overflow-hidden border-t border-l p-6', d.slice(0, 7) !== cursor.slice(0, 7) && 'opacity-40')}><button type="button" onClick={() => { setCursor(d); setView('Day') }} className={cx('mb-3 grid size-22 place-items-center rounded-full text-12 font-medium', d === TODAY ? 'bg-ink text-white' : 'hover:bg-white/60')}>{parse(d).getDate()}</button>{list.slice(0, 3).map((e) => <button key={e.id} type="button" onClick={() => { setCursor(d); setView('Day') }} className="mb-2 block w-full truncate rounded-6 px-6 py-1 text-left text-11 font-medium" style={{ background: palette[e.color].bg, color: palette[e.color].fg }}>{e.title}</button>)}{list.length > 3 && <span className="px-6 text-10 text-mute">+{list.length - 3} more</span>}</div>
                })}
              </div></>
          ) : (
            <div className="scroll-thin flex min-h-0 flex-1 flex-col overflow-x-auto">
              <div className={cx('flex shrink-0 pl-46 text-13', view === 'Week' && 'min-w-640')}>{days.map((d) => <button key={d} type="button" onClick={() => { setCursor(d); setView('Day') }} className="flex h-28 flex-1 items-center gap-9 pl-18 text-mute">{fmt(d, { weekday: 'short' })}<b className={cx('font-semibold', d === TODAY ? 'grid size-25 place-items-center rounded-full bg-ink text-white' : 'text-ink')}>{parse(d).getDate()}</b></button>)}</div>
              <div className={cx('relative mt-15 min-h-0 flex-1', view === 'Week' && 'min-w-640')}>
                {Array.from({ length: 11 }, (_, i) => <div key={i} className="absolute inset-x-0 flex h-0 items-center" style={{ top: `${i * 10}%` }}><span className="num w-46 text-11 text-mute">{i < 10 && hm(START + i * 60)}</span><span className="h-px flex-1 bg-ink/6" /></div>)}
                <div className="absolute inset-y-0 right-0 left-46 flex">
                  {days.map((d, i) => (
                    <div key={d} className={cx('relative flex-1', i > 0 && 'hairline border-l')} onDoubleClick={(ev) => {
                      if (ev.target !== ev.currentTarget) return
                      const r = ev.currentTarget.getBoundingClientRect()
                      const s = START + Math.floor((((ev.clientY - r.top) / r.height) * (END - START)) / 30) * 30
                      setForm({ ...blank, date: d, start: pad(s), end: pad(Math.min(END, s + 60)) })
                    }}>
                      {shown.filter((e) => e.date === d).map((e) => <EventBlock key={e.id} e={e} onMove={() => move(e)} />)}
                      {d === TODAY && <span className="pointer-events-none absolute inset-x-0 h-2 bg-[#d6494f]" style={{ top: `${((NOW - START) / (END - START)) * 100}%` }}><span className="absolute -top-3 -left-3 size-7 rounded-full bg-[#d6494f]" /></span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>

        <div className="flex min-h-0 flex-col gap-15">
          <Card className="shrink-0 px-16 pt-14 pb-13">
            <h2 className="text-14 font-semibold">{fmt(cursor, { month: 'long', year: 'numeric' })}</h2>
            <div className="mt-12 grid grid-cols-7 gap-y-2 text-center text-12">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="pb-4 text-11 text-mute">{d}</span>)}
              {cells.slice(0, weeksInMonth * 7).map((d, i) => d.slice(0, 7) !== cursor.slice(0, 7) ? <span key={d} /> : (
                <button key={d} type="button" aria-label={fmt(d, { month: 'long', day: 'numeric' })} onClick={() => setCursor(d)} className={cx('mx-auto h-32 w-39 rounded-full font-medium transition', d === TODAY ? 'bg-ink text-white' : week.includes(d) && view === 'Week' ? 'bg-ink/6' : d === cursor ? 'bg-ink/12' : 'hover:bg-white/60', i % 7 > 4 && d !== TODAY && 'font-normal text-mute')}>{parse(d).getDate()}</button>
              ))}
            </div>
          </Card>
          <Card className="flex flex-1 flex-col px-16 pt-16 pb-14">
            <CardTitle sub="Today">Up next</CardTitle>
            <div className="mt-14 space-y-13">
              {[['Lumen vendor review', '13:30 · Elena Novak', 'elena', 'lumen-rollout'], ['Prep: Orchard workshop', '15:00 · Clara Weiss', 'clara', 'studio'], ['Send Helix quote', '16:30 · Daniel Reyes', 'daniel', 'enterprise-license']].map(([a, b, p, d]) => <button key={a} type="button" onClick={() => navigate(`/deals/${d}`)} className="tile flex h-58 w-full items-center gap-10 px-13 text-left hover:bg-white/60"><span className="h-32 w-2 rounded-full bg-[#5f6b85]" /><span className="min-w-0 flex-1"><b className="block truncate text-13 leading-18 font-semibold">{a}</b><span className="text-12 text-mute">{b}</span></span><Avatar id={p} size={26} /></button>)}
            </div>
            <div className="well mt-14 px-13 py-11"><p className="flex justify-between text-12"><span className="text-body">Free today</span><b className="font-semibold">2h 40m</b></p><div className="mt-8 flex h-8 gap-4">{[[18, 1], [9, 0], [13, 1], [9, 0], [17, 1], [13, 1], [9, 0]].map(([w, busy], i) => <span key={i} className={cx('rounded-full', busy ? 'bg-ink/35' : 'bg-ink/8')} style={{ flex: w }} />)}</div><p className="mt-7 flex justify-between text-10 text-mute"><span>8:00</span><span>13:00</span><span>18:00</span></p></div>
            <div className="tile mt-auto flex h-56 items-center gap-12 px-13"><Icon name="video" size={16} /><span className="flex-1"><b className="block text-13 leading-17 font-semibold">Video link ready</b><span className="text-11 text-mute">Starts in 1h 10m</span></span><Button size="sm" dark onClick={() => navigate('/meetings/atlas-renewal')}>Join</Button></div>
          </Card>
        </div>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Reschedule event' : 'New event'}>
        {form && <form onSubmit={save} className="space-y-14">
          <Field label="Title"><input required className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Intro call" /></Field>
          <div className="grid grid-cols-3 gap-12"><Field label="Date"><input required type="date" className="field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field><Field label="Start"><input required type="time" min="08:00" max="17:45" className="field" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field><Field label="End"><input required type="time" min="08:15" max="18:00" className="field" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field></div>
          <div className="grid grid-cols-2 gap-12"><Field label="Calendar"><select className="field" value={form.calendar} onChange={(e) => setForm({ ...form, calendar: e.target.value as CalEvent['calendar'] })}>{cals.slice(1).map((c) => <option key={c}>{c}</option>)}</select></Field>{!form.id && <Field label="With"><select className="field" value={form.with} onChange={(e) => setForm({ ...form, with: e.target.value })}><option value="">Nobody</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}</div>
          <div className="flex justify-end gap-8 pt-4"><Button onClick={() => setForm(null)}>Cancel</Button><Button dark type="submit">{form.id ? 'Save changes' : 'Create event'}</Button></div>
        </form>}
      </Modal>
    </Page>
  )
}
