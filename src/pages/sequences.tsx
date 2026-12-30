import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Disc, Empty, Field, Icon, MenuItem, Modal, Popover, Progress, SearchField, Select, type IconName } from '@/components/ui'
import { team } from '@/data/people'
import type { SeqStep, Sequence } from '@/data/types'
import { enrolledPeople } from '@/data/work'
import { cx, uid } from '@/lib/format'
import { personName, useCrm } from '@/store'

const tabs = ['Active', 'Paused', 'Drafts', 'Archived'] as const
const icon: Record<SeqStep['kind'], IconName> = { email: 'mail', call: 'phone', task: 'tasks' }
const replies = [0.24, 0.4, 0.34, 0.58, 0.48, 0.64, 0.4, 0.74, 0.58, 0.82, 0.66, 1, 0.74, 0.92]

export default function Sequences() {
  const { sequences, set, updateSequence, toast } = useCrm()
  const navigate = useNavigate()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Active')
  const [q, setQ] = useState('')
  const [owner, setOwner] = useState('Owner')
  const [id, setId] = useState('renewal')
  const [winner, setWinner] = useState<'A' | 'B'>('B')
  const [editing, setEditing] = useState<SeqStep[] | null>(null)
  const [creating, setCreating] = useState<string | null>(null)
  const list = sequences.filter((s) => s.status === tab && s.name.toLowerCase().includes(q.toLowerCase()) && (owner === 'Owner' || personName(s.ownerId) === owner))
  const s = list.find((x) => x.id === id) ?? list[0]
  const active = sequences.filter((x) => x.status === 'Active').length
  const create = (name: string, steps: SeqStep[]) => {
    const n: Sequence = { id: `s-${uid()}`, name, status: 'Drafts', ownerId: 'me', enrolled: 0, open: 0, reply: 0, meetings: 0, steps: steps.map((x) => ({ ...x, stats: x.stats.map(([, l]) => ['0', l]) })) }
    set({ sequences: [n, ...sequences] })
    setTab('Drafts')
    setId(n.id)
    toast('Sequence created', `${name} · saved as draft`)
  }
  return (
    <Page title="Sequences" sub={`Automated outreach · ${active} active`} tabs={tabs} tab={tab} onTab={setTab} left={<SearchField value={q} onChange={setQ} placeholder="Search sequences..." className="w-220" />}
      actions={<>
        <Select icon="contacts" value={owner} options={['Owner', ...team.map((t) => t.name)]} onChange={setOwner} />
        <Popover trigger={({ toggle }) => <Button icon="template" onClick={toggle}>Templates</Button>}>{sequences.slice(0, 5).map((x) => <MenuItem key={x.id} icon="copy" onClick={() => create(`${x.name} copy`, x.steps)}>{x.name}</MenuItem>)}</Popover>
        <Button dark icon="plus" onClick={() => setCreating('')}>New sequence</Button>
      </>}>
      <div className="grid gap-15 lg:h-full lg:grid-cols-[331fr_653fr_301fr]">
        <Card className="flex min-h-0 flex-col p-13 pt-18">
          <div className="px-7"><CardTitle right={<span className="text-11 text-mute">Reply rate</span>}>{list.length} sequences</CardTitle></div>
          <ul className="scroll-none -mx-3 mt-9 flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-3 pb-6">
            {list.map((x) => <li key={x.id}><button type="button" onClick={() => setId(x.id)} aria-current={x.id === s?.id} className={cx('w-full rounded-16 px-13 py-11 text-left transition', x.id === s?.id ? 'tile-solid' : 'hover:bg-white/35')}>
              <span className="flex items-center gap-9 text-13 font-semibold">{x.id === s?.id ? <span className="grid size-28 place-items-center rounded-10 bg-ink text-white"><Icon name="plain" size={14} /></span> : <Disc icon="plain" size={28} />}<span className="min-w-0 flex-1 truncate">{x.name}</span><span className={cx(x.reply < 8 && x.enrolled > 0 && 'text-bad')}>{x.reply}%</span></span>
              <span className="mt-7 flex items-center justify-between text-12 text-mute">{x.steps.length} steps · {x.enrolled} enrolled<Progress className="w-65" value={x.reply * 2.8} /></span>
            </button></li>)}
            {!list.length && <Empty icon="megaphone" title="No sequences" body="Nothing matches here." />}
          </ul>
          <div className="well shrink-0 px-13 py-12"><p className="flex justify-between text-12 font-semibold"><span>Sent today</span><span>412 / 600</span></p><Progress className="mt-9" height={5} value={69} /><p className="mt-9 text-11 text-mute">Daily mailbox limit resets at 00:00 Istanbul</p></div>
        </Card>

        {s ? <Card className="flex min-h-0 flex-col px-20 pt-20 pb-20">
          <div className="flex items-start justify-between gap-10">
            <div className="min-w-0"><h2 className="flex items-center gap-12 text-16 leading-22 font-semibold tracking-[-.025em]"><span className="truncate">{s.name}</span><Badge dot tone={s.status === 'Active' ? 'green' : 'gray'}>{s.status === 'Drafts' ? 'Draft' : s.status}</Badge></h2><p className="mt-2 truncate text-12 text-mute">Owner {personName(s.ownerId)} · {s.steps.length} steps over {s.steps.at(-1)?.day ?? 0} days · business days only</p></div>
            <div className="flex gap-10"><Button size="sm" icon={s.status === 'Active' ? 'pauseCircle' : 'playCircle'} onClick={() => { const next = s.status === 'Active' ? 'Paused' : 'Active'; updateSequence(s.id, { status: next }); setTab(next); toast(next === 'Active' ? 'Sequence started' : 'Sequence paused', s.name) }}>{s.status === 'Active' ? 'Pause' : 'Start'}</Button><Button size="sm" icon="pen" onClick={() => setEditing(s.steps)}>Edit</Button></div>
          </div>
          <div className="mt-15 grid shrink-0 grid-cols-2 gap-9 sm:grid-cols-4">{[['Enrolled', s.enrolled, '+22 this week'], ['Open rate', `${s.open}%`, 'Industry 41%'], ['Reply rate', `${s.reply}%`, `${Math.round((s.enrolled * s.reply) / 100)} replies`], ['Meetings', s.meetings, `$${s.meetings * 13 + 9}K pipeline`]].map(([a, b, c]) => <div key={a} className="rounded-12 bg-white/45 px-13 py-10"><p className="text-11 text-body">{a}</p><p className="text-18 leading-23 font-semibold tracking-[-.03em]">{b}</p><p className="text-11 text-mute">{c}</p></div>)}</div>
          <ol className="scroll-none mt-16 min-h-0 flex-1 overflow-y-auto">
            {s.steps.map((x, i) => (
              <li key={x.id} className="flex gap-14">
                <span className="flex w-56 shrink-0 flex-col items-center"><span className={cx('flex h-22 items-center rounded-full px-8 text-11 font-semibold whitespace-nowrap', i === 0 ? 'bg-ink text-white' : 'bg-ink/6')}>Day {x.day}</span>{i < s.steps.length - 1 && <span className="my-3 w-px flex-1 bg-ink/12" />}</span>
                <button type="button" onClick={() => setEditing(s.steps)} className="tile mb-9 flex h-59 min-w-0 flex-1 items-center gap-14 px-14 text-left hover:bg-white/60">
                  <Disc icon={icon[x.kind]} size={28} /><span className="min-w-0 flex-1"><b className="block truncate text-13 leading-17 font-semibold">{x.title}</b><span className="block truncate text-11 text-mute">{x.body}</span></span>
                  <span className="hidden sm:flex">{x.stats.map(([v, l]) => <span key={l} className="w-68"><b className="block text-13 leading-16 font-semibold">{v}</b><span className="text-10 text-mute">{l}</span></span>)}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="tile mt-10 shrink-0 px-15 py-13">
            <CardTitle right={<Badge dot tone="green">{winner} is winning</Badge>}><Icon name="mail" size={15} className="mr-8 inline -translate-y-1" />Subject line test · Step 1</CardTitle>
            {([['A', 'Your Northwind plan renews soon', 58], ['B', '{first_name}, a quick look at your year', 71]] as const).map(([k, t, v]) => <button key={k} type="button" onClick={() => { setWinner(k); toast(`Variant ${k} set as winner`, t) }} className="mt-10 flex w-full items-center gap-11 text-left text-12"><span className={cx('grid size-22 place-items-center rounded-8 text-11 font-semibold', winner === k ? 'bg-ink text-white' : 'bg-ink/6')}>{k}</span><span className="min-w-0 flex-1 truncate font-medium">{t}</span><Progress className="w-90 sm:w-150" height={6} value={v} /><b className="w-60 text-right font-semibold whitespace-nowrap">{v}% open</b></button>)}
          </div>
        </Card> : <Card><Empty icon="megaphone" title={`No ${tab.toLowerCase()} sequences`} body="Start one from a template." /></Card>}

        <div className="flex min-h-0 flex-col gap-15">
          <Card className="shrink-0 px-18 pt-18 pb-16"><CardTitle right={<span className="text-12 text-mute">14 days</span>}>Replies by day</CardTitle><div className="mt-18 flex h-91 items-end gap-5">{replies.map((v, i) => <span key={i} title={`${Math.round(v * 24)} replies`} className={cx('flex-1 rounded-t-4 transition', i === 13 ? 'rounded-4 bg-[#23242c]' : 'bg-ink/12 hover:bg-ink/30')} style={{ height: `${v * 100}%` }} />)}</div><p className="mt-10 flex justify-between text-11 text-mute"><span>Dec 5</span><b className="font-semibold text-ink">Today</b></p></Card>
          <Card className="flex min-h-0 flex-1 flex-col px-18 pt-18 pb-14">
            <CardTitle right={<button type="button" className="text-12 font-medium" onClick={() => navigate('/contacts')}>View all</button>}>Recently enrolled</CardTitle>
            <ul className="mt-8 flex flex-1 flex-col justify-around gap-6">{enrolledPeople.map((p) => <li key={p.id} className="flex items-center gap-11"><Avatar id={p.id} size={27} /><span className="min-w-0 flex-1"><b className="block truncate text-12 leading-15 font-semibold">{personName(p.id)}</b><span className="block truncate text-11 leading-14 text-mute">{p.company}</span></span><Badge tone={p.tone}>{p.status}</Badge></li>)}</ul>
          </Card>
        </div>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit steps" sub={s?.name} width={620}>
        {editing && <form onSubmit={(e) => { e.preventDefault(); updateSequence(s.id, { steps: [...editing].sort((a, b) => a.day - b.day) }); setEditing(null); toast('Sequence saved', s.name) }}>
          <div className="scroll-thin max-h-420 space-y-10 overflow-y-auto pr-4">{editing.map((x, i) => {
            const patch = (p: Partial<SeqStep>) => setEditing(editing.map((y, j) => (j === i ? { ...y, ...p } : y)))
            return <div key={x.id} className="rounded-14 bg-ink/4 p-12"><div className="flex items-center gap-8"><span className="text-12 text-mute">Day</span><input type="number" min={1} aria-label="Day" className="field w-64!" value={x.day} onChange={(e) => patch({ day: Number(e.target.value) })} /><input required aria-label="Title" className="field" value={x.title} onChange={(e) => patch({ title: e.target.value })} /><button type="button" aria-label="Remove step" onClick={() => setEditing(editing.filter((_, j) => j !== i))} className="p-6 text-mute hover:text-bad"><Icon name="trash" size={15} /></button></div><textarea rows={2} aria-label="Body" className="field mt-8 resize-none" value={x.body} onChange={(e) => patch({ body: e.target.value })} /></div>
          })}</div>
          <div className="mt-14 flex justify-between"><Button icon="plus" onClick={() => setEditing([...editing, { id: uid(), day: (editing.at(-1)?.day ?? 0) + 2, kind: 'email', title: 'Email · New step', body: 'Hi {first_name}, ', stats: [['0', 'Sent'], ['0%', 'Opened'], ['0%', 'Replied']] }])}>Add step</Button><Button dark type="submit">Save</Button></div>
        </form>}
      </Modal>
      <Modal open={creating !== null} onClose={() => setCreating(null)} title="New sequence" sub="Starts as a draft with one email step.">
        <form className="space-y-14" onSubmit={(e) => { e.preventDefault(); create(creating!, [{ id: uid(), day: 1, kind: 'email', title: 'Email · Intro', body: 'Hi {first_name}, ', stats: [['0', 'Sent'], ['0%', 'Opened'], ['0%', 'Replied']] }]); setCreating(null) }}><Field label="Name"><input required className="field" value={creating ?? ''} onChange={(e) => setCreating(e.target.value)} placeholder="e.g. January onboarding" /></Field><div className="flex justify-end gap-8"><Button onClick={() => setCreating(null)}>Cancel</Button><Button dark type="submit">Create</Button></div></form>
      </Modal>
    </Page>
  )
}
