import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '@/brand'
import { ActivityRow } from '@/components/activity'
import { ColumnChart, Dashes, DotMatrix, Legend, Lollipops, MiniBars, Spikes, type Bar } from '@/components/charts'
import { NewDealButton, Page } from '@/components/shell'
import { Avatar, AvatarStack, Badge, Button, Card, CardTitle, Disc, Icon, Monogram, Progress, Select, Tabs, type IconName } from '@/components/ui'
import { pipelineTotals, stages, stageName, stageTotals } from '@/data/crm'
import { cx, download, series, toCsv, usd, usdK } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

const tabs = ['Overview', 'Sales', 'Activity', 'Forecast'] as const
type Tab = (typeof tabs)[number]
const periods = ['This month', 'This quarter', 'This year'] as const
type Period = (typeof periods)[number]
const teams = ['All teams', 'Enterprise', 'Mid-market'] as const
type Team = (typeof teams)[number]
/** Share of the total each team contributes in the demo data. */
const share: Record<Team, number> = { 'All teams': 1, Enterprise: 0.62, 'Mid-market': 0.38 }

const curve = [92, 96, 99, 104, 108, 112, 128, 146, 168, 182, 196, 212, 224, 226, 228, 222, 218, 215, 196, 188, 184, 186, 190, 194, 198, 196, 192, 194, 198, 210, 232, 252, 268, 282, 292, 300, 318, 330, 336, 342, 344, 340, 336, 334, 338, 342, 338, 330, 322, 318, 322, 326, 334, 344, 358, 372, 384, 396, 410, 482]
const day = (i: number) => new Date(2026, 9, 1 + Math.round((i / (curve.length - 1)) * 78)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const months: (Bar & { deals: number; vs: number })[] = (
  [['Jan', 62.4, 9, 4], ['Feb', 71.2, 10, 6.1], ['Mar', 58.3, 8, -3.2], ['Apr', 79.1, 11, 8.4], ['May', 74, 10, 2.7], ['Jun', 87.9, 12, 13.4], ['Jul', 69.4, 9, -1.8], ['Aug', 92.3, 13, 11], ['Sep', 84.6, 12, 5.2], ['Oct', 96.8, 13, 9.1], ['Nov', 101.2, 14, 6.5], ['Dec', 41, 6, -2]] as const
).map(([label, value, deals, vs]) => ({ label, value, deals, vs, pending: label === 'Dec' }))
const weeks: typeof months = series(41, 12, 12, 27).map((v, i) => ({ label: `W${i + 40}`, value: +v.toFixed(1), deals: 2 + (i % 4), vs: +((v - 18) / 1.8).toFixed(1), pending: i === 11 }))
const fullMonth: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }

function Kpi({ icon, label, badge, value, children, to }: { icon: IconName; label: string; badge: string; value: string; children: React.ReactNode; to: string }) {
  return (
    <Link to={to} className="glass flex min-h-140 flex-col justify-between p-16 pb-18 transition hover:brightness-[1.03]">
      <span className="flex items-center gap-10">
        <Disc icon={icon} size={28} />
        <span className="flex-1 truncate text-13 text-body">{label}</span>
        <Badge tone="green">{badge}</Badge>
      </span>
      <span className="flex items-end justify-between gap-8">
        <span className="text-26 leading-none font-semibold tracking-[-.035em] whitespace-nowrap">{value}</span>
        {children}
      </span>
    </Link>
  )
}

const today = [
  { t: '11:30', title: 'Demo · Lumen Health', sub: 'Video · 45 min', people: [], live: true },
  { t: '14:00', title: 'Call · Atlas Freight', sub: 'Procurement review', people: ['amara'] },
  { t: '15:30', title: 'Northwind renewal', sub: 'Pricing and legal', people: ['elena', 'amara', 'noah'] },
  { t: '17:00', title: 'Pipeline review', sub: 'Weekly · team', people: ['marcus', 'noah'] },
]
export const sellers = [
  { id: 'elena', won: 268, quota: 112, trend: '+24%' },
  { id: 'daniel', won: 225, quota: 94, trend: '+11%' },
  { id: 'clara', won: 211, quota: 88, trend: '+9%' },
  { id: 'marcus', won: 170, quota: 71, trend: '+4%' },
  { id: 'noah', won: 158, quota: 66, trend: '+2%' },
  { id: 'arjun', won: 58, quota: 48, trend: '-3%' },
]

export default function Dashboard() {
  const [tab, setTab] = useState<Tab>('Overview')
  const [period, setPeriod] = useState<Period>('This quarter')
  const [group, setGroup] = useState<Team>('All teams')
  const { deals, toast } = useCrm()
  const navigate = useNavigate()
  const h = new Date().getHours()
  const greeting = h < 5 || h >= 17 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon'
  const exportCsv = () => {
    download('dashboard.csv', toCsv([['Month', 'Closed won ($K)', 'Deals', '% vs target'], ...months.map((m) => [m.label, m.value, m.deals, m.vs])]))
    toast('Export ready', 'dashboard.csv downloaded')
  }
  return (
    <Page
      title={`${greeting}, ${brand.user}`} sub="Q4 · 23 days left in the quarter"
      tabs={tabs} tab={tab} onTab={(t) => (t === 'Forecast' ? navigate('/forecast') : setTab(t))}
      actions={<>
        <Select icon="calendar" value={period} options={periods} onChange={setPeriod} />
        <Select icon="contacts" value={group} options={teams} onChange={setGroup} />
        <Button icon="download" onClick={exportCsv}>Export</Button>
        <NewDealButton />
      </>}
    >
      {tab === 'Overview' && <Overview period={period} group={group} deals={deals} />}
      {tab === 'Sales' && <Sales />}
      {tab === 'Activity' && <Feed />}
    </Page>
  )
}

function Overview({ period, group, deals }: { period: Period; group: Team; deals: ReturnType<typeof useCrm.getState>['deals'] }) {
  const k = share[group]
  const won = { 'This month': 142300, 'This quarter': 482400, 'This year': 968400 }[period] * k
  const goal = { 'This month': 200000, 'This quarter': 600000, 'This year': 1200000 }[period] * k
  const tag = { 'This month': 'Dec', 'This quarter': 'Q4', 'This year': '2026' }[period]
  const total = pipelineTotals(deals)
  const { toast } = useCrm()
  const navigate = useNavigate()
  const [grain, setGrain] = useState<'Month' | 'Week'>('Month')
  const data = grain === 'Month' ? months : weeks
  const seller = sellers[0]
  return (
    <div className="grid gap-16 lg:h-full lg:grid-rows-[minmax(0,300fr)_minmax(0,404fr)]">
      <div className="grid min-h-0 gap-16 lg:grid-cols-[501fr_482fr_301fr]">
        <Card className="flex min-h-300 flex-col px-24 pt-22 pb-18 lg:min-h-0">
          <div className="flex items-center gap-10">
            <Disc icon="dollar" />
            <span className="flex-1 text-13 text-body">Revenue won · {tag}</span>
            <Badge tone="green" className="h-24!"><Icon name="check" size={13} />+18.4%</Badge>
          </div>
          <p className="mt-10 flex items-baseline gap-12"><span className="text-48 leading-[1.15] font-semibold tracking-[-.04em]">{usd(won)}</span><span className="text-13 text-mute">of {usdK(goal)}</span></p>
          <p className="mt-2 text-12 text-mute">{Math.round((won / goal) * 100)}% of goal · ${((goal - won) / 1000).toFixed(1)}K to go in 23 days</p>
          <div className="mt-20 min-h-80 flex-1 pr-4"><Lollipops points={curve.map((v, i) => ({ label: day(i), value: Math.round(v * (won / 482400)) }))} /></div>
          <div className="mt-8 flex justify-between text-11 text-mute"><span>Oct</span><span>Nov</span><span className="font-semibold text-ink">Dec</span></div>
        </Card>
        <div className="grid min-h-0 gap-14 sm:grid-cols-2">
          <Kpi to="/pipeline" icon="target" label="Pipeline value" badge="+9%" value={usdK(total.sum * k)}><Spikes seed={7} /></Kpi>
          <Kpi to="/reports" icon="cup" label="Win rate" badge="+3.1 pt" value={group === 'Enterprise' ? '35.1%' : group === 'Mid-market' ? '28.0%' : '32.4%'}><MiniBars width={96} height={42} gap={3.5} values={[0.55, 0.68, 0.6, 0.74, 0.62, 0.78, 0.84, 0.7, 0.86, 0.94, 0.8, 0.92]} /></Kpi>
          <Kpi to="/reports" icon="stopwatch" label="Sales cycle" badge="−4 days" value="21 days"><Dashes on={['3-1', '3-3']} /></Kpi>
          <Kpi to="/companies" icon="contacts" label="Active accounts" badge="+64" value={Math.round(1248 * k).toLocaleString('en-US')}><DotMatrix seed={12} /></Kpi>
        </div>
        <Card className="flex flex-col p-18">
          <CardTitle sub="Fri, Dec 18" right={<span className="text-12 text-mute">{today.length} events</span>}>Today</CardTitle>
          <div className="mt-10 flex min-h-0 flex-1 flex-col gap-9">
            {today.map((e) => (
              <div key={e.t} className={cx('flex min-h-50 flex-1 items-center gap-12 rounded-14 px-13', e.live ? 'bg-[#0c0d11] text-white shadow-[0_.4rem_1rem_-.2rem_rgb(15_16_30/.4)]' : 'tile')}>
                <span className="num w-42 text-13 font-medium">{e.t}{e.live && <span className="block text-10 font-normal text-white/50">now</span>}</span>
                <span className={cx('h-30 w-px', e.live ? 'bg-white/20' : 'bg-ink/10')} />
                <span className="min-w-0 flex-1"><span className="block truncate text-13 font-semibold">{e.title}</span><span className={cx('block truncate text-12', e.live ? 'text-white/55' : 'text-mute')}>{e.sub}</span></span>
                {e.live ? <button type="button" onClick={() => { toast('Joining Lumen demo', 'Opening the call'); navigate('/meetings/atlas-renewal') }} className="flex h-28 items-center gap-6 rounded-full bg-white px-12 text-12 font-semibold text-ink active:scale-95"><Icon name="video" size={14} />Join</button> : <AvatarStack ids={e.people} size={22} />}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid min-h-0 gap-16 lg:grid-cols-[660fr_321fr_301fr]">
        <Card className="flex min-h-400 flex-col px-20 pt-16 pb-24 lg:min-h-0">
          <div className="flex items-start justify-between gap-12">
            <div><h2 className="text-14 font-semibold">Revenue vs target</h2><p className="text-12 text-mute">{grain === 'Month' ? 'Monthly closed won, last 12 months' : 'Weekly closed won, last 12 weeks'}</p></div>
            <div className="flex items-center gap-12"><Legend items={[['Won', '#17181f']]} /><Tabs size="sm" items={['Month', 'Week'] as const} value={grain} onChange={setGrain} /></div>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-y-8 sm:grid-cols-[142fr_160fr_160fr_160fr]">
            {[['Closed won YTD', '$968.4K', '+12.4%'], ['Monthly avg', '$80.7K'], ['Best month', 'Nov · $101.2K'], ['Months on target', '8 of 11']].map(([a, b, c], i) => (
              <div key={a} className={cx(i > 0 && 'hairline sm:border-l sm:pl-16')}><dt className="text-11 text-mute">{a}</dt><dd className="flex items-center gap-8 text-14 font-semibold whitespace-nowrap">{b}{c && <span className="text-11 font-medium text-ok">{c}</span>}</dd></div>
            ))}
          </dl>
          <div className="mt-24 min-h-0 flex-1">
            <ColumnChart key={grain} data={data} max={grain === 'Month' ? 150 : 40} ticks={grain === 'Month' ? [0, 50, 100, 150] : [0, 10, 20, 30, 40]} format={(v) => (v ? `$${v}K` : '$0')} focus={10} tooltip={(b) => {
              const m = b as (typeof months)[number]
              return <><span className="flex items-center gap-8 text-11 text-white/55">{fullMonth[m.label] ?? m.label}<span className={cx('rounded-6 px-6 py-1 font-medium', m.vs >= 0 ? 'bg-[#11402a] text-[#5fe09a]' : 'bg-[#4a1a26] text-[#ff9ab0]')}>{m.vs >= 0 ? '+' : ''}{m.vs}% vs target</span></span><span className="mt-3 block text-16 font-semibold tracking-[-.02em]">${m.value}K <span className="text-11 font-normal text-white/50">{m.deals} deals</span></span></>
            }} />
          </div>
        </Card>
        <Card className="flex flex-col p-20 pt-16">
          <CardTitle sub={`${total.count} deals`} right={<span className="text-13 font-semibold">{usdK(total.sum)}</span>}>Pipeline</CardTitle>
          <div className="mt-13 flex flex-1 flex-col justify-between">
            {stages.map((s, i) => {
              const t = stageTotals(s.id, deals)
              const conv = ['64%', '65%', '63%', '50%'][i]
              return (
                <Link key={s.id} to="/pipeline" className="group block">
                  <span className="flex justify-between text-13 font-semibold"><span>{s.name}<span className="ml-7 text-12 font-normal text-faint">{t.count} deals</span></span>{usdK(t.sum)}</span>
                  <span className="mt-6 flex items-center gap-14"><Progress className="flex-1" height={9} value={(t.sum / 420000) * [100, 73, 63, 65, 68][i]} color={`rgb(30 18 38 / ${[0.34, 0.45, 0.58, 0.74, 0.94][i]})`} /><span className="flex w-34 justify-end text-11 whitespace-nowrap text-mute">{conv ? `→ ${conv}` : <Icon name="check" size={13} />}</span></span>
                </Link>
              )
            })}
          </div>
          <p className="well mt-16 flex h-32 items-center gap-8 px-12 text-12 font-medium"><Icon name="graph" size={14} />Lead to won 13.8%, up from 11.2%</p>
          <div className="mt-14 grid grid-cols-2 gap-14">
            {[['$20.5K', 'Avg. deal'], ['$61K / wk', 'Velocity']].map(([a, b]) => <div key={b} className="well px-10 py-6"><p className="text-13 font-semibold">{a}</p><p className="text-11 text-mute">{b}</p></div>)}
          </div>
        </Card>
        <Card className="flex flex-col p-18 pt-16">
          <CardTitle right={<span className="text-12 text-mute">Q4</span>}>Top sellers</CardTitle>
          <div className="tile mt-8 flex items-center gap-14 p-14">
            <span className="relative rounded-full border-2 border-ink p-3"><Avatar id={seller.id} size={50} /><span className="absolute -top-5 -right-5 grid size-20 place-items-center rounded-full bg-ink text-white"><Icon name="cup" size={11} /></span></span>
            <div><p className="text-11 text-mute">#1 · {seller.quota}% of quota</p><p className="text-14 leading-18 font-semibold">{personName(seller.id)}</p><p className="flex items-center gap-10 text-20 leading-24 font-semibold tracking-[-.03em]">${seller.won}K<span className="text-11 font-medium tracking-normal text-ok">{seller.trend}</span></p></div>
          </div>
          <ol className="mt-4 flex flex-1 flex-col justify-around">
            {sellers.slice(1).map((s, i) => (
              <li key={s.id} className="flex items-center gap-10 text-13">
                <span className="w-12 text-11 text-faint">{i + 2}</span><Avatar id={s.id} size={25} />
                <span className="min-w-0 flex-1"><span className="block truncate leading-16 font-medium">{personName(s.id)}</span><Progress className="mt-3" height={4} value={s.quota} /></span>
                <span className="w-46 text-right font-semibold">${s.won}K</span>
              </li>
            ))}
          </ol>
          <div className="well mt-8 px-12 py-9"><p className="flex justify-between text-12 font-medium"><span>Team quota</span><span>$1.31M / $1.6M · 82%</span></p><Progress className="mt-7" height={5} value={82} /></div>
        </Card>
      </div>
    </div>
  )
}

function Sales() {
  const deals = useCrm((s) => s.deals)
  const top = [...deals].filter((d) => d.stage !== 'lost').sort((a, b) => b.value - a.value)
  return (
    <div className="grid gap-16 lg:h-full lg:grid-cols-[1fr_25rem]">
      <Card className="flex min-h-0 flex-col p-20">
        <CardTitle sub="by value" right={<Link to="/pipeline" className="text-12 font-medium">View pipeline →</Link>}>Largest deals</CardTitle>
        <div className="scroll-thin mt-10 min-h-0 flex-1 overflow-y-auto">
          {top.map((d) => (
            <Link key={d.id} to={`/deals/${d.id}`} className="hairline flex items-center gap-12 border-t py-11 text-13 hover:bg-white/25">
              <Monogram>{companyName(d.companyId)[0]}</Monogram>
              <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{d.name}</b><span className="text-12 text-mute">{companyName(d.companyId)}</span></span>
              <Badge>{stageName(d.stage)}</Badge>
              <span className="hidden w-120 sm:block"><Progress value={d.prob} /></span>
              <span className="w-70 text-right font-semibold">{usd(d.value)}</span><Avatar id={d.ownerId} size={26} />
            </Link>
          ))}
        </div>
      </Card>
      <Card className="flex flex-col p-20">
        <CardTitle sub="Q4 quota">Reps</CardTitle>
        <ul className="mt-14 flex flex-1 flex-col justify-around gap-12">
          {sellers.map((s) => <li key={s.id} className="flex items-center gap-12"><Avatar id={s.id} size={36} /><span className="flex-1"><span className="flex justify-between text-13 font-semibold"><span>{personName(s.id)}</span>${s.won}K</span><Progress className="mt-6" height={5} value={s.quota} /><span className="mt-3 flex justify-between text-11 text-mute"><span>{s.quota}% of quota</span><span className={s.trend.startsWith('-') ? 'text-bad' : 'text-ok'}>{s.trend}</span></span></span></li>)}
        </ul>
      </Card>
    </div>
  )
}

function Feed() {
  const activities = useCrm((s) => s.activities)
  return (
    <Card className="scroll-thin overflow-y-auto p-20 lg:h-full">
      <CardTitle sub="everything the team logged">Activity</CardTitle>
      <div className="mt-14">{activities.map((a, i) => <ActivityRow key={a.id} a={a} last={i === activities.length - 1} showDeal />)}</div>
    </Card>
  )
}
