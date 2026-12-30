import { motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Legend } from '@/components/charts'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Icon, Progress, Select, Tabs } from '@/components/ui'
import type { Tone } from '@/data/types'
import { cx, download, toCsv, usdK } from '@/lib/format'
import { personName, useCrm } from '@/store'
import { pipeTabs } from './pipeline'

const spans = ['Month', 'Quarter', 'Year'] as const
type Span = (typeof spans)[number]
const groups = ['All teams', 'Enterprise', 'Mid-market'] as const
const calls: Record<string, Tone> = { Commit: 'green', 'Best case': 'gray', 'At risk': 'red' }
const seedReps = [
  { id: 'marcus', team: 'Enterprise', quota: 180, closed: 142, commit: 30, best: 12, call: 'Commit' },
  { id: 'elena', team: 'Enterprise', quota: 160, closed: 108, commit: 36, best: 18, call: 'Commit' },
  { id: 'noah', team: 'Mid-market', quota: 120, closed: 74, commit: 22, best: 16, call: 'Best case' },
  { id: 'peter', team: 'Enterprise', quota: 100, closed: 52, commit: 14, best: 10, call: 'At risk' },
  { id: 'clara', team: 'Mid-market', quota: 80, closed: 42, commit: 14, best: 8, call: 'Best case' },
]
const weekly: [number, number, number][] = [[14, 0, 0], [38, 10, 6], [62, 14, 8], [94, 18, 10], [126, 24, 12], [162, 30, 16], [196, 38, 20], [228, 46, 26], [258, 54, 30], [290, 74, 36], [328, 92, 46], [328, 110, 58], [328, 116, 64]]
const cfg: Record<Span, { sub: string; k: number; label: (i: number) => string; focus: number }> = {
  Month: { sub: 'March 2027 · quota $210K', k: 0.33, label: (i) => `${1 + i * 2}`, focus: 10 },
  Quarter: { sub: 'Q1 2027 · quota $640K', k: 1, label: (i) => `W${i + 1}`, focus: 10 },
  Year: { sub: 'FY 2027 · quota $2.56M', k: 4, label: (i) => `P${i + 1}`, focus: 10 },
}
const grey = (a: number) => `rgb(24 24 36 / ${a})`

export default function Forecast() {
  const navigate = useNavigate()
  const { toast, busyToast } = useCrm()
  const [span, setSpan] = useState<Span>('Quarter')
  const [team, setTeam] = useState<(typeof groups)[number]>('All teams')
  const [sort, setSort] = useState<'gap' | 'closed' | 'attainment'>('closed')
  const [reps, setReps] = useState(seedReps)
  const [sent, setSent] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const rows = reps.filter((r) => team === 'All teams' || r.team === team).sort((a, b) => (sort === 'closed' ? b.closed - a.closed : sort === 'gap' ? b.quota - b.closed - (a.quota - a.closed) : b.closed / b.quota - a.closed / a.quota))
  const sum = (k: 'quota' | 'closed' | 'commit' | 'best') => rows.reduce((s, r) => s + r[k], 0) * cfg[span].k * 1000
  const [quota, closed, commit, best] = [sum('quota'), sum('closed'), sum('commit'), sum('best')]
  const gap = Math.max(0, quota - closed - commit - best)
  const parts: [string, number, number][] = [['Closed won', closed, 0.94], ['Commit', commit, 0.45], ['Best case', best, 0.24], ['Gap to quota', gap, 0.08]]
  const scale = team === 'All teams' ? 1 : closed / (418 * cfg[span].k * 1000)
  const pct = (v: number) => Math.round((v / quota) * 100)
  return (
    <Page title="Forecast" sub={cfg[span].sub} tabs={pipeTabs} tab="Forecast" onTab={(t) => t !== 'Forecast' && navigate(t === 'List' ? '/pipeline?view=list' : '/pipeline')}
      left={<Tabs items={spans} value={span} onChange={setSpan} />}
      actions={<><Select icon="contacts" value={team} options={groups} onChange={setTeam} /><Button icon="download" onClick={() => { download('forecast.csv', toCsv([['Rep', 'Quota', 'Closed', 'Commit', 'Best case', 'Call'], ...rows.map((r) => [personName(r.id), r.quota, r.closed, r.commit, r.best, r.call])])); toast('Export ready', 'forecast.csv downloaded') }}>Export</Button><Button dark icon="check" disabled={sent} onClick={() => busyToast('Submitting forecast...', `${usdK(closed + commit)} commit`, () => { setSent(true); toast('Forecast submitted', 'Marcus Bell was notified') })}>{sent ? 'Submitted' : 'Submit forecast'}</Button></>}>
      <div className="grid gap-15 lg:h-full lg:grid-rows-[minmax(0,330fr)_minmax(0,375fr)]">
        <div className="grid min-h-0 gap-16 lg:grid-cols-[403fr_895fr]">
          <Card className="flex flex-col px-21 pt-19 pb-18">
            <CardTitle right={<Badge dot className="bg-[#a9d5c6]/45! text-ok!">On track</Badge>}>Quota attainment</CardTitle>
            <p className="mt-14 flex items-baseline gap-10"><span className="text-36 leading-42 font-semibold tracking-[-.045em]">{usdK(closed)}</span><span className="text-14 text-mute">of {usdK(quota)}</span></p>
            <div className="mt-12 flex h-14 gap-4">{parts.map(([n, v, a]) => <motion.span key={n} layout className="rounded-4" style={{ flex: Math.max(v, 1), background: grey(a) }} />)}</div>
            <ul className="mt-14 space-y-6 text-13">{parts.map(([n, v, a]) => <li key={n} className="flex items-center"><span className="mr-9 size-9 rounded-full" style={{ background: grey(a) }} /><span className="flex-1 font-medium">{n}</span><b className="font-semibold">{usdK(v)}</b><span className="w-42 text-right text-12 text-faint">{pct(v)}%</span></li>)}</ul>
            <p className="well mt-14 flex min-h-34 items-center py-6 lg:mt-auto gap-10 px-14 text-12 text-mute"><Icon name="sparkles" size={14} className="text-ink" />Closing 3 commit deals puts you at 84% by Feb 15.</p>
          </Card>
          <Card className="flex min-h-300 flex-col px-20 pt-18 pb-14 lg:min-h-0">
            <CardTitle sub="weekly, cumulative" right={<Legend items={[['Closed', grey(0.94)], ['Commit', grey(0.45)], ['Best case', grey(0.2)]]} />}>Forecast vs quota</CardTitle>
            <div className="mt-20 flex min-h-0 flex-1">
              <div className="relative w-36 text-11 text-mute">{[0, 160, 320, 480, 640].map((t) => <span key={t} className="absolute translate-y-1/2" style={{ bottom: `${(t / 640) * 100}%` }}>{t ? usdK(t * cfg[span].k * scale * 1000) : 0}</span>)}</div>
              <div className="flex min-w-0 flex-1 justify-between" onPointerLeave={() => setHover(null)}>
                {weekly.map(([a, b, c], i) => (
                  <div key={i} className="relative flex h-full w-14 flex-col sm:w-21 items-center justify-end gap-3" onPointerEnter={() => setHover(i)}>
                    {[[c, grey(0.18)], [b, grey(i < 10 ? 0.45 : 0.42)], [a, i === cfg[span].focus ? '#26272f' : grey(i > 10 ? 0.2 : 0.55)]].map(([v, bg], j) => Number(v) > 0 && <motion.span key={j} initial={{ height: 0 }} animate={{ height: `${(Number(v) / 640) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.02 }} className="w-full rounded-[.28rem]" style={{ background: String(bg) }} />)}
                    {hover === i && <span className="pointer-events-none absolute -top-14 z-10 rounded-10 bg-ink px-10 py-6 text-11 whitespace-nowrap text-white" style={{ transform: i > 10 ? 'translateX(-30%)' : undefined }}>{cfg[span].label(i)} · {usdK((a + b + c) * cfg[span].k * scale * 1000)}</span>}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8 flex justify-between pl-36">{weekly.map((_, i) => <span key={i} className={cx('w-14 text-center text-9 sm:w-21 sm:text-11', i === cfg[span].focus ? 'font-semibold' : 'text-mute')}>{cfg[span].label(i)}</span>)}</div>
          </Card>
        </div>
        <Card className="scroll-none flex flex-col overflow-x-auto px-21 pt-14 pb-14">
          <CardTitle sub="commit is what each rep submitted" right={<Select size="sm" label={`Sort: ${sort}`} value={sort} options={['closed', 'gap', 'attainment'] as const} onChange={setSort} />}>By rep</CardTitle>
          <table className="w-full min-w-840 flex-1 text-13">
            <thead><tr className="text-left text-11 text-mute">{['Rep', 'Quota', 'Closed', 'Commit', 'Best case', 'Attainment', 'Forecast call'].map((h, i) => <th key={h} className={cx('pt-10 pb-9 pl-4 font-normal', ['w-[38%]', 'w-[8%]', 'w-[8%]', 'w-[8%]', 'w-[8%]', 'w-[18%]', ''][i])}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => {
              const at = Math.round((r.closed / r.quota) * 100)
              const m = cfg[span].k * 1000
              return <tr key={r.id} className="hairline border-t *:pl-4"><td><span className="flex items-center gap-11 font-medium"><Avatar id={r.id} size={26} />{personName(r.id)}</span></td><td className="text-body">{usdK(r.quota * m)}</td><td className="font-semibold">{usdK(r.closed * m)}</td><td className="text-body">{usdK(r.commit * m)}</td><td className="text-body">{usdK(r.best * m)}</td><td><span className="flex items-center gap-11 text-12 text-mute"><Progress className="w-148" height={6} value={at} />{at}%</span></td><td>
                <button type="button" title="Click to change the call" onClick={() => { const o = Object.keys(calls); setReps(reps.map((x) => (x.id === r.id ? { ...x, call: o[(o.indexOf(x.call) + 1) % 3] } : x))) }}><Badge dot tone={calls[r.call]}>{r.call}</Badge></button>
              </td></tr>
            })}</tbody>
          </table>
        </Card>
      </div>
    </Page>
  )
}
