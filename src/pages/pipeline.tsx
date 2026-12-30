import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragOverEvent } from '@dnd-kit/core'
import { useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Dashes, DotLine, DotMatrix, MiniBars, Spikes } from '@/components/charts'
import { NewDealButton, Page } from '@/components/shell'
import { Avatar, AvatarStack, Badge, Button, Card, Disc, Icon, MenuItem, Monogram, Popover, Progress, SearchField, Select, type IconName } from '@/components/ui'
import { pipelineTotals, stageName, stages, stageTotals, type StageMeta } from '@/data/crm'
import type { Deal, StageId } from '@/data/types'
import { cx, series, usd, usdK } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

export const pipeTabs = ['Board', 'List', 'Forecast'] as const
const types = ['All deals', 'New business', 'Expansion', 'Renewal'] as const
const sizes = { 'Any size': 0, 'Over $10K': 10000, 'Over $25K': 25000 } as const

function Stat({ icon, label, badge, bad, value, sub, children }: { icon: IconName; label: string; badge: string; bad?: boolean; value: string; sub: string; children: React.ReactNode }) {
  return (
    <Card className="flex min-h-112 flex-col justify-between p-17 pb-14 lg:min-h-0">
      <div className="flex items-center gap-10"><Disc icon={icon} size={26} /><span className="flex-1 truncate text-13 text-body">{label}</span><Badge tone={bad ? 'red' : 'green'}>{badge}</Badge></div>
      <div className="flex items-end justify-between gap-6"><div className="min-w-0"><p className={cx('text-24 leading-28 font-semibold tracking-[-.035em]', bad && 'text-bad')}>{value}</p><p className="truncate text-11 text-mute">{sub}</p></div>{children}</div>
    </Card>
  )
}

function DealCard({ deal, floating }: { deal: Deal; floating?: boolean }) {
  const co = companyName(deal.companyId)
  return (
    <div className={cx('tile flex h-full flex-col justify-between px-13 py-12 text-left', floating && 'rotate-3 bg-[linear-gradient(170deg,#ffffffee,#e9e4f3ee)]! shadow-[0_1rem_2rem_-.3rem_rgb(50_40_90/.35)]!')}>
      <div className="flex items-center gap-10"><Monogram size={30}>{co[0]}</Monogram><span className="min-w-0"><span className="block truncate text-13 leading-17 font-semibold">{deal.name}</span><span className="block truncate text-11 text-mute">{co}</span></span></div>
      <div className="flex items-center justify-between"><span className="text-15 font-semibold tracking-[-.02em]">{usd(deal.value)}</span>{deal.tag && <Badge tone={deal.tag.tone}>{deal.tag.label}</Badge>}</div>
      <div className="flex items-center gap-7 text-11 text-mute">
        <Avatar id={deal.ownerId} size={20} /><Icon name="calendar" size={13} /><span className="flex-1 whitespace-nowrap">{deal.stage === 'won' ? `Won ${deal.close.replace(/^Won /, '')}` : deal.close}</span>
        {deal.stage === 'won' ? <Icon name="check" size={15} className="text-ok" /> : <><Progress className="w-38" height={4} value={deal.prob} />{deal.prob}%</>}
      </div>
    </div>
  )
}
function Draggable({ deal, onOpen }: { deal: Deal; onOpen: () => void }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: deal.id })
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} aria-label={`${deal.name}, ${usd(deal.value)}`} onClick={onOpen} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); else listeners?.onKeyDown?.(e) }} className={cx('h-119 shrink-0 cursor-grab touch-manipulation transition', isDragging ? 'opacity-40' : 'hover:-translate-y-1')}>
      <DealCard deal={deal} />
    </div>
  )
}

function Column({ meta, deals, all, over }: { meta: StageMeta; deals: Deal[]; all: Deal[]; over: boolean }) {
  const { setNodeRef } = useDroppable({ id: meta.id })
  const open = useCrm((s) => s.openNewDeal)
  const navigate = useNavigate()
  const t = stageTotals(meta.id, all)
  const bars = useMemo(() => series(meta.added, 14, 0.12, 0.85).map((v, i) => (i === 13 ? 1 : v * (0.45 + i / 24))), [meta.added])
  const won = meta.id === 'won'
  return (
    <section ref={setNodeRef} aria-label={meta.name} className={cx('glass flex w-250 shrink-0 flex-col p-10 pt-13 transition lg:w-auto lg:min-w-0', over && 'ring-2 ring-ink/15')}>
      <header className="flex items-center gap-8 px-6 text-13"><span className="size-7 rounded-full" style={{ background: meta.color }} /><h2 className="font-semibold">{meta.name}</h2><span className="flex-1 text-12 text-faint">{t.count}</span><span className="font-medium">{usdK(t.sum)}</span></header>
      <Progress className="mx-1 mt-9 shrink-0" height={2.5} value={meta.fill} color={meta.color} track="rgb(40 48 90 / .06)" />
      <div className="scroll-none mt-11 flex min-h-0 flex-1 flex-col gap-10 overflow-y-auto pb-6">
        {deals.map((d) => <Draggable key={d.id} deal={d} onOpen={() => navigate(`/deals/${d.id}`)} />)}
        {over && <div className="h-112 shrink-0 rounded-14 border border-dashed border-vio/45 bg-white/25" />}
        {!won && <button type="button" onClick={() => open({ stage: meta.id })} className="flex h-32 shrink-0 items-center justify-center gap-7 rounded-12 text-12 font-medium text-body transition hover:bg-white/45"><Icon name="plus" size={14} />Add deal</button>}
      </div>
      <footer className="tile mt-6 shrink-0 px-12 py-9">
        <p className="flex justify-between text-11 text-mute"><span>{won ? 'Won this month' : 'Weighted'}</span><span>{won ? `${t.count} deals` : meta.age}</span></p>
        <p className="text-15 leading-20 font-semibold">{usdK(t.weighted)}</p>
        <div className="mt-6 *:w-full!"><MiniBars values={bars} height={16} gap={3} /></div>
        <p className="mt-4 flex justify-between text-10 text-mute"><span>New deals · 14 days</span><span className="font-semibold text-ink">{meta.added} added</span></p>
      </footer>
    </section>
  )
}

export default function Pipeline() {
  const { deals, moveDeal, toast } = useCrm()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' ? 'List' : 'Board'
  const navigate = useNavigate()
  const [type, setType] = useState<(typeof types)[number]>('All deals')
  const [size, setSize] = useState<keyof typeof sizes>('Any size')
  const [owner, setOwner] = useState('')
  const [q, setQ] = useState('')
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<StageId | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] } }))

  const shown = deals.filter((d) => (type === 'All deals' || d.type === type) && d.value >= sizes[size] && (!owner || d.ownerId === owner) && (!q || `${d.name} ${companyName(d.companyId)}`.toLowerCase().includes(q.toLowerCase())))
  const total = pipelineTotals(deals)
  const weighted = stages.reduce((s, m) => s + (m.id === 'won' ? 0 : stageTotals(m.id, deals).weighted), 170000)
  const owners = [...new Set(deals.map((d) => d.ownerId))]
  const active = deals.find((d) => d.id === drag)
  const filtered = size !== 'Any size' || owner || q

  const end = (e: DragEndEvent) => {
    const to = e.over?.id as StageId | undefined
    const deal = deals.find((d) => d.id === e.active.id)
    setDrag(null)
    setOver(null)
    if (to && deal && deal.stage !== to) {
      moveDeal(deal.id, to)
      toast(`Moved to ${stageName(to)}`, `${deal.name} · ${usd(deal.value)}`)
    }
  }
  return (
    <Page
      title="Pipeline" sub={`${total.count} open deals · ${usdK(total.sum)}`}
      tabs={pipeTabs} tab={view} onTab={(t) => (t === 'Forecast' ? navigate('/forecast') : setParams(t === 'List' ? { view: 'list' } : {}))}
      left={<AvatarStack ids={['me', 'elena', 'marcus', 'clara', 'noah']} size={26} overlap={6} />}
      actions={<>
        <Select icon="pipeline" value={type} options={types} onChange={setType} />
        <Popover width={250} trigger={({ toggle }) => <Button icon="filter" onClick={toggle}>Filter{filtered && <span className="size-6 rounded-full bg-ink" />}</Button>}>
          <div className="p-6"><SearchField value={q} onChange={setQ} placeholder="Name or company" size="sm" /></div>
          <p className="px-10 pt-6 pb-2 text-11 text-mute">Deal size</p>
          {(Object.keys(sizes) as (keyof typeof sizes)[]).map((s) => <MenuItem key={s} active={s === size} onClick={() => setSize(s)}>{s}</MenuItem>)}
          <p className="px-10 pt-6 pb-4 text-11 text-mute">Owner</p>
          <div className="flex flex-wrap gap-6 px-10 pb-8">{owners.map((o) => <button key={o} type="button" aria-label={personName(o)} aria-pressed={o === owner} onClick={() => setOwner(o === owner ? '' : o)} className={cx('rounded-full border-2', o === owner ? 'border-ink' : 'border-transparent')}><Avatar id={o} size={26} /></button>)}</div>
          {filtered && <MenuItem icon="close" onClick={() => { setSize('Any size'); setOwner(''); setQ('') }}>Clear filters</MenuItem>}
        </Popover>
        <NewDealButton />
      </>}
    >
      <div className="flex flex-col gap-14 lg:h-full">
        <div className="grid shrink-0 grid-cols-1 gap-16 sm:grid-cols-2 lg:h-115 lg:grid-cols-5">
          <Stat icon="pipeline" label="Open pipeline" badge="+9%" value={usdK(total.sum)} sub={`${total.count} deals`}><Spikes seed={23} centered width={96} height={36} /></Stat>
          <Stat icon="clock" label="Weighted" badge="+6%" value={usdK(weighted)} sub="by stage probability"><Dashes rows={3} on={['0-1', '0-3', '1-0', '1-2']} width={92} height={30} /></Stat>
          <Stat icon="calendar" label="Closing this month" badge="18" value="$214K" sub="deals due by Dec 31"><DotMatrix seed={5} rows={3} cols={11} width={88} height={30} density={0.26} /></Stat>
          <Stat icon="sleep" label="Stalled" badge="7" bad value="$96K" sub="no activity 14 days"><Spikes seed={91} n={17} width={96} height={38} /></Stat>
          <Stat icon="dollar" label="Avg. deal size" badge="+4%" value={`$${(total.sum / total.count / 1000).toFixed(1)}K`} sub="vs $8.6K last Q"><DotLine seed={3} /></Stat>
        </div>
        {view === 'Board' ? (
          <DndContext sensors={sensors} onDragStart={(e) => setDrag(String(e.active.id))} onDragOver={(e: DragOverEvent) => setOver((e.over?.id as StageId) ?? null)} onDragEnd={end} onDragCancel={() => { setDrag(null); setOver(null) }}>
            <div className="scroll-none -mx-16 flex min-h-540 flex-1 gap-16 overflow-x-auto px-16 lg:mx-0 lg:grid lg:min-h-0 lg:grid-cols-5 lg:overflow-visible lg:px-0">
              {stages.map((s) => <Column key={s.id} meta={s} all={deals} deals={shown.filter((d) => d.stage === s.id)} over={!!active && over === s.id && active.stage !== s.id} />)}
            </div>
            {createPortal(<DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>{active && <div className="h-119"><DealCard deal={active} floating /></div>}</DragOverlay>, document.body)}
          </DndContext>
        ) : <DealTable deals={shown} />}
      </div>
    </Page>
  )
}

const cols = ['Deal', 'Stage', 'Value', 'Probability', 'Close', 'Owner'] as const
export function DealTable({ deals, style }: { deals: Deal[]; style?: CSSProperties }) {
  const navigate = useNavigate()
  const [sort, setSort] = useState<{ by: (typeof cols)[number]; dir: 1 | -1 }>({ by: 'Value', dir: -1 })
  const order = [...stages.map((s) => s.id), 'lost']
  const key = (d: Deal) => ({ Deal: d.name, Stage: order.indexOf(d.stage), Value: d.value, Probability: d.prob, Close: Date.parse(`${d.close.replace(/^Won /, '')} ${/^(Jan|Feb|Mar)/.test(d.close) ? 2027 : 2026}`), Owner: personName(d.ownerId) })[sort.by]
  const rows = [...deals].sort((a, b) => (key(a) > key(b) ? 1 : -1) * sort.dir)
  return (
    <Card className="scroll-thin min-h-0 flex-1 overflow-auto px-20 pb-12" style={style}>
      <table className="w-full min-w-720 text-13">
        <thead><tr className="text-left text-12 text-mute">{cols.map((c) => <th key={c} className="py-13 font-normal" aria-sort={sort.by === c ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}><button type="button" className="inline-flex items-center gap-4 hover:text-ink" onClick={() => setSort({ by: c, dir: sort.by === c ? (-sort.dir as 1 | -1) : 1 })}>{c}{sort.by === c && <Icon name="down" size={11} className={sort.dir === 1 ? 'rotate-180' : ''} />}</button></th>)}</tr></thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id} onClick={() => navigate(`/deals/${d.id}`)} className="hairline cursor-pointer border-t transition-colors hover:bg-white/30">
              <td className="py-9"><span className="flex items-center gap-10"><Monogram size={30}>{companyName(d.companyId)[0]}</Monogram><span><button type="button" className="block font-semibold">{d.name}</button><span className="text-12 text-mute">{companyName(d.companyId)}</span></span></span></td>
              <td><Badge dot tone={d.stage === 'won' ? 'green' : d.stage === 'lost' ? 'red' : d.stage === 'negotiation' ? 'yellow' : d.stage === 'proposal' ? 'violet' : d.stage === 'qualified' ? 'blue' : 'gray'}>{stageName(d.stage)}</Badge></td>
              <td className="num font-semibold">{usd(d.value)}</td>
              <td><span className="flex items-center gap-10 text-12 text-mute"><Progress className="w-90" value={d.prob} />{d.prob}%</span></td>
              <td className="text-body">{d.close}</td>
              <td><span className="flex items-center gap-8 text-body"><Avatar id={d.ownerId} size={24} />{personName(d.ownerId)}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="py-60 text-center text-13 text-mute">No deals match these filters.</p>}
    </Card>
  )
}
