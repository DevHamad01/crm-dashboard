import { useState } from 'react'
import { ColumnChart, Legend, MiniBars, type Bar } from '@/components/charts'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Progress, Select } from '@/components/ui'
import type { Tone } from '@/data/types'
import { cx, download, toCsv, usd } from '@/lib/format'
import { personName, useCrm } from '@/store'

const tabs = ['Revenue', 'Pipeline', 'Activity', 'Team'] as const
type Tab = (typeof tabs)[number]
const ranges = ['Oct 1 – Dec 31', 'Jul 1 – Sep 30', 'Full year 2026'] as const
const owners = ['All owners', 'Marcus Bell', 'Elena Novak', 'Noah Ferreira', 'Peter Lund'] as const
const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
interface Set {
  title: string
  sub: string
  legend: [string, string]
  main: number[]
  ghost: number[]
  max: number
  ticks: number[]
  money: boolean
  kpis: [string, string, string, Tone, number[]][]
}
const up = [0.42, 0.55, 0.48, 0.66, 0.76, 0.64, 0.86, 1]
const sets: Record<Tab, Set> = {
  Revenue: { title: 'Revenue by month', sub: 'Won vs target', legend: ['Won', 'Target'], main: [21.6, 26, 24, 31, 29, 34, 30, 37.4, 41, 39, 46.2, 28], ghost: [24, 25, 27, 27, 29.5, 31, 32, 36, 36, 40, 42.4, 45], max: 60, ticks: [0, 20, 40, 60], money: true, kpis: [['Revenue won', '$412K', '+14.2%', 'gray', up], ['Win rate', '32%', '+3.1 pts', 'green', [0.6, 0.5, 0.72, 0.62, 0.72, 0.82, 0.76, 0.82]], ['Avg deal size', '$18.4K', '-2.4%', 'pink', [0.8, 0.7, 0.82, 0.6, 0.72, 0.62, 0.62, 0.5]], ['Sales cycle', '34 days', '-5 days', 'green', [0.88, 0.76, 0.8, 0.7, 0.6, 0.6, 0.5, 0.5]]] },
  Pipeline: { title: 'Pipeline created by month', sub: 'Created vs goal', legend: ['Created', 'Goal'], main: [82, 96, 88, 104, 112, 126, 98, 118, 134, 142, 158, 71], ghost: [90, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150], max: 180, ticks: [0, 60, 120, 180], money: true, kpis: [['Pipeline created', '$371K', '+9.0%', 'green', up], ['Open deals', '142', '+12', 'green', [0.5, 0.6, 0.55, 0.7, 0.72, 0.8, 0.85, 0.95]], ['Coverage', '3.1x', '+0.4x', 'green', [0.5, 0.55, 0.6, 0.62, 0.7, 0.74, 0.8, 0.9]], ['Stalled', '7 deals', '+2', 'pink', [0.3, 0.35, 0.3, 0.5, 0.45, 0.6, 0.55, 0.7]]] },
  Activity: { title: 'Touches by month', sub: 'Calls and emails vs plan', legend: ['Touches', 'Plan'], main: [310, 342, 330, 388, 402, 420, 360, 441, 468, 480, 512, 260], ghost: [320, 330, 340, 360, 380, 400, 400, 420, 440, 460, 480, 500], max: 600, ticks: [0, 200, 400, 600], money: false, kpis: [['Emails sent', '3,284', '+11%', 'green', up], ['Calls', '742', '+6%', 'green', [0.5, 0.6, 0.55, 0.65, 0.7, 0.72, 0.8, 0.85]], ['Meetings', '118', '-3%', 'pink', [0.8, 0.82, 0.76, 0.7, 0.75, 0.68, 0.7, 0.62]], ['Reply rate', '21%', '+2.4 pts', 'green', [0.4, 0.5, 0.52, 0.6, 0.58, 0.7, 0.75, 0.84]]] },
  Team: { title: 'Quota attainment by month', sub: 'Team % vs 100% plan', legend: ['Attainment', 'Plan'], main: [78, 84, 80, 92, 88, 97, 85, 101, 104, 96, 110, 62], ghost: Array(12).fill(100), max: 120, ticks: [0, 40, 80, 120], money: false, kpis: [['Team quota', '82%', '+7 pts', 'green', up], ['Reps on track', '3 of 4', '+1', 'green', [0.4, 0.4, 0.6, 0.6, 0.6, 0.8, 0.8, 0.8]], ['Ramp time', '61 days', '-9 days', 'green', [0.9, 0.86, 0.8, 0.78, 0.7, 0.66, 0.6, 0.55]], ['Coaching calls', '26', '+4', 'green', [0.3, 0.4, 0.5, 0.5, 0.6, 0.7, 0.72, 0.8]]] },
}
const sources: [string, number][] = [['Referral', 48], ['Outbound', 36], ['Website', 31], ['Events', 27], ['Partners', 22], ['Paid ads', 14]]
const board = [
  { id: 'marcus', won: 128, deals: 14, rate: 38, quota: 112 },
  { id: 'elena', won: 104, deals: 11, rate: 34, quota: 94 },
  { id: 'noah', won: 86, deals: 10, rate: 31, quota: 81 },
  { id: 'peter', won: 61, deals: 8, rate: 26, quota: 64 },
]
const funnel: [string, number, number, string][] = [['Leads', 1240, 89, ''], ['Qualified', 520, 55, '42%'], ['Demo', 369, 39, '71%'], ['Proposal', 148, 27, '40%'], ['Won', 47, 15, '32%']]
const period = { Month: 0.36, Quarter: 1, Year: 3.4 } as const

export default function Reports() {
  const { toast } = useCrm()
  const [tab, setTab] = useState<Tab>('Revenue')
  const [range, setRange] = useState<(typeof ranges)[number]>('Oct 1 – Dec 31')
  const [owner, setOwner] = useState<(typeof owners)[number]>('All owners')
  const [per, setPer] = useState<keyof typeof period>('Quarter')
  const s = sets[tab]
  const rep = board.find((b) => personName(b.id) === owner)
  const k = rep && s.money ? rep.won / 379 : 1
  const data: Bar[] = labels.map((label, i) => ({ label, value: +(s.main[i] * k).toFixed(1), ghost: s.ghost[i] * k, pending: i === 11 }))
  // Shorter ranges focus the last full month inside them.
  const focus = range === 'Jul 1 – Sep 30' ? 8 : 10
  const fmt = (v: number) => (s.money ? (v ? `$${v}K` : '$0') : tab === 'Team' ? `${v}%` : String(v))
  const rows = rep ? [rep] : board
  const exportCsv = () => {
    download(`report-${tab.toLowerCase()}.csv`, toCsv([['Month', s.legend[0], s.legend[1]], ...data.map((d) => [d.label, d.value, +(d.ghost ?? 0).toFixed(1)])]))
    toast('Report exported', `${tab} · ${range}`)
  }
  return (
    <Page title="Reports" sub="Q4 2026 · updated 5 min ago" tabs={tabs} tab={tab} onTab={setTab}
      actions={<><Select icon="calendar" value={range} options={ranges} onChange={setRange} /><Select icon="contacts" value={owner} options={owners} onChange={setOwner} /><Button dark onClick={exportCsv}>Export report</Button></>}>
      <div className="grid gap-15 lg:h-full lg:grid-rows-[minmax(0,115fr)_minmax(0,300fr)_minmax(0,275fr)]">
        <div className="grid grid-cols-1 gap-15 sm:grid-cols-2 lg:grid-cols-[290fr_290fr_290fr_401fr]">
          {s.kpis.map(([label, value, delta, tone, bars]) => <Card key={label} className="flex min-h-108 items-end justify-between p-18 pb-17 lg:min-h-0"><div className="flex h-full flex-col items-start justify-between"><span className="text-12 text-mute">{label}</span><span className="text-26 leading-30 font-semibold tracking-[-.04em] whitespace-nowrap">{label === 'Revenue won' && rep ? `$${rep.won}K` : label === 'Win rate' && rep ? `${rep.rate}%` : value}</span><Badge tone={tone} className={cx(tone === 'gray' && 'bg-ink/7!')}>{delta}</Badge></div><MiniBars values={bars} width={70} height={52} gap={3.5} flat={tone === 'gray'} /></Card>)}
        </div>
        <div className="grid min-h-0 gap-15 lg:grid-cols-[900fr_401fr]">
          <Card className="flex min-h-300 flex-col px-18 pt-17 pb-14 lg:min-h-0">
            <CardTitle sub={s.sub} right={<Legend items={[[s.legend[0], '#17181f'], [s.legend[1], 'rgb(18 18 30/.18)']]} />}>{s.title}</CardTitle>
            <div className="mt-24 min-h-0 flex-1"><ColumnChart key={tab} data={data} max={s.max * k} ticks={s.ticks.map((t) => +(t * k).toFixed(0))} format={fmt} focus={focus} paired barWidth={14} light tooltip={(b, i) => {
              const d = ((b.value - (b.ghost ?? 0)) / (b.ghost || 1)) * 100
              return <><span className="block text-11 text-mute">{new Date(2026, i).toLocaleDateString('en-US', { month: 'long' })}</span><b className="block text-14 leading-18 font-semibold">{s.money ? usd(b.value * 1000) : fmt(b.value)}</b><span className={cx('text-11', d >= 0 ? 'text-ok' : 'text-bad')}>{d >= 0 ? '+' : ''}{d.toFixed(1)}% vs {s.legend[1].toLowerCase()}</span></>
            }} /></div>
          </Card>
          <Card className="flex flex-col p-18 pt-17">
            <CardTitle>Win rate by source</CardTitle>
            <ul className="mt-8 flex flex-1 flex-col justify-around gap-6">{sources.map(([n, v], i) => <li key={n}><span className="flex justify-between text-12 font-medium"><span>{n}</span><b className="font-semibold">{v}%</b></span><Progress className="mt-5" height={7} value={v * 2} color={`rgb(28 28 40 / ${0.95 - i * 0.09})`} /></li>)}</ul>
          </Card>
        </div>
        <div className="grid min-h-0 gap-15 lg:grid-cols-[900fr_401fr]">
          <Card className="scroll-none flex flex-col overflow-x-auto px-18 pt-15 pb-10">
            <CardTitle right={<Select size="sm" value={per} options={Object.keys(period) as (keyof typeof period)[]} onChange={setPer} />}>Team leaderboard</CardTitle>
            <table className="mt-10 w-full min-w-560 text-13">
              <thead><tr className="h-28 text-left text-12 text-mute">{['Rep', 'Won', 'Deals', 'Win rate', 'Quota'].map((h, i) => <th key={h} className={cx('font-normal', ['w-[43%]', 'w-[12.7%]', 'w-[9.3%]', 'w-[17.4%]', ''][i])}>{h}</th>)}</tr></thead>
              <tbody>{rows.map((r) => <tr key={r.id} className="h-44"><td><span className="flex items-center gap-11 font-medium"><Avatar id={r.id} size={25} />{personName(r.id)}</span></td><td className="font-semibold">${Math.round(r.won * period[per])}K</td><td className="text-body">{Math.round(r.deals * period[per])}</td><td><span className="flex items-center gap-10 text-12 text-mute"><Progress className="w-86" value={r.rate * 2.3} />{r.rate}%</span></td><td><Badge tone={r.quota >= 100 ? 'green' : r.quota >= 75 ? 'gray' : 'yellow'}>{r.quota}%</Badge></td></tr>)}</tbody>
            </table>
          </Card>
          <Card className="flex flex-col px-18 pt-17 pb-17">
            <CardTitle>Conversion funnel</CardTitle>
            <ul className="mt-5 flex flex-1 flex-col justify-around">{funnel.map(([n, v, w, r], i) => <li key={n} className="flex items-center text-12"><span className="w-82 text-body">{n}</span><span className="flex-1"><span className={cx('flex h-24 items-center rounded-8 px-8 text-12 font-semibold', i < 3 ? 'text-white' : 'text-ink')} style={{ width: `${w}%`, background: `rgb(28 29 38 / ${[0.96, 0.78, 0.62, 0.42, 0.24][i]})` }}>{v.toLocaleString('en-US')}</span></span><span className="w-34 text-right text-11 text-mute">{r}</span></li>)}</ul>
            <p className="well mt-9 px-13 py-9 text-12 text-mute"><b className="mr-5 font-semibold text-ink">3.8%</b>lead to won, up from 3.1% last quarter</p>
          </Card>
        </div>
      </div>
    </Page>
  )
}
