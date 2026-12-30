import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ActivityRow } from '@/components/activity'
import { NewDealButton, Page } from '@/components/shell'
import { Avatar, AvatarStack, Badge, Button, Card, CardTitle, Empty, Field, Icon, Modal, Monogram, SearchField, Select } from '@/components/ui'
import type { Company } from '@/data/types'
import { uid, usd, usdK } from '@/lib/format'
import { personName, useCrm } from '@/store'
import { statusTone } from './contacts'
import { DealTable } from './pipeline'

const tabs = ['All', 'Customers', 'Prospects', 'At risk'] as const
const want = { All: null, Customers: 'Customer', Prospects: 'Prospect', 'At risk': 'Churn risk' } as const

export function CompaniesList() {
  const { companies, contacts, deals, set, toast } = useCrm()
  const navigate = useNavigate()
  const [tab, setTab] = useState<(typeof tabs)[number]>('All')
  const [q, setQ] = useState('')
  const industries = ['All industries', ...new Set(companies.map((c) => c.industry))]
  const [ind, setInd] = useState('All industries')
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: '', industry: '', city: '', employees: '' })
  const rows = companies.filter((c) => (!want[tab] || c.status === want[tab]) && (ind === 'All industries' || c.industry === ind) && `${c.name} ${c.city}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Companies" sub={`${companies.length} accounts · ${usdK(companies.reduce((s, c) => s + c.arr, 0))} ARR`} tabs={tabs} tab={tab} onTab={setTab} left={<SearchField value={q} onChange={setQ} placeholder="Search companies..." className="w-220" />}
      actions={<><Select icon="filter" value={ind} options={industries} onChange={setInd} /><Button dark icon="plus" onClick={() => setAdding(true)}>New company</Button></>}>
      <div className="scroll-none grid auto-rows-min gap-16 sm:grid-cols-2 lg:h-full lg:grid-cols-4 lg:overflow-y-auto">
        {rows.map((c) => {
          const people = contacts.filter((p) => p.companyId === c.id)
          const open = deals.filter((d) => d.companyId === c.id && !['won', 'lost'].includes(d.stage))
          return (
            <Link key={c.id} to={`/companies/${c.id}`} className="glass block p-18 transition hover:brightness-[1.03]">
              <span className="flex items-start justify-between"><Monogram size={40}>{c.name[0]}</Monogram><Badge dot tone={statusTone(c.status)}>{c.status}</Badge></span>
              <b className="mt-12 block text-15 font-semibold tracking-[-.02em]">{c.name}</b><span className="text-12 text-mute">{c.industry} · {c.city}</span>
              <span className="well mt-12 grid grid-cols-2 px-12 py-8"><span><span className="block text-11 text-mute">ARR</span><span className="text-14 font-semibold">{c.arr ? usd(c.arr) : '—'}</span></span><span><span className="block text-11 text-mute">Open deals</span><span className="text-14 font-semibold">{open.length ? `${open.length} · ${usdK(open.reduce((s, d) => s + d.value, 0))}` : '—'}</span></span></span>
              <span className="mt-12 flex h-26 items-center justify-between text-12 text-mute">{people.length ? <AvatarStack ids={people.slice(0, 4).map((p) => p.id)} size={24} /> : 'No contacts'}<span className="flex items-center gap-6"><Avatar id={c.ownerId} size={18} />{personName(c.ownerId)}</span></span>
            </Link>
          )
        })}
        {!rows.length && <Card className="col-span-full"><Empty icon="companies" title="No companies found" body="Try a different filter." /></Card>}
      </div>
      <Modal open={adding} onClose={() => setAdding(false)} title="New company">
        <form className="space-y-14" onSubmit={(e) => {
          e.preventDefault()
          const c: Company = { id: `c-${uid()}`, name: f.name, industry: f.industry, city: f.city, employees: Number(f.employees) || 1, status: 'Prospect', ownerId: 'me', arr: 0, domain: `${f.name.toLowerCase().replace(/\W/g, '')}.com` }
          set({ companies: [c, ...companies] })
          setAdding(false)
          setF({ name: '', industry: '', city: '', employees: '' })
          toast('Company added', c.name)
          navigate(`/companies/${c.id}`)
        }}>
          <Field label="Name"><input required className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-12"><Field label="Industry"><input required className="field" value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })} /></Field><Field label="City"><input required className="field" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field><Field label="Employees"><input type="number" min={1} className="field" value={f.employees} onChange={(e) => setF({ ...f, employees: e.target.value })} /></Field></div>
          <div className="flex justify-end gap-8 pt-4"><Button onClick={() => setAdding(false)}>Cancel</Button><Button dark type="submit">Add company</Button></div>
        </form>
      </Modal>
    </Page>
  )
}

export function CompanyPage() {
  const { id } = useParams()
  const { companies, contacts, deals, activities, invoices, openNewDeal } = useCrm()
  const c = companies.find((x) => x.id === id)
  if (!c) return <Page title="Company not found"><Card className="h-full"><Empty icon="companies" title="No such company" body="Open the companies list to find another one." /></Card></Page>
  const people = contacts.filter((p) => p.companyId === c.id)
  const mine = deals.filter((d) => d.companyId === c.id)
  const acts = activities.filter((a) => mine.some((d) => d.id === a.dealId))
  const bills = invoices.filter((i) => i.companyId === c.id)
  const open = mine.filter((d) => !['won', 'lost'].includes(d.stage))
  return (
    <Page title={c.name} sub={<><Link to="/companies">Companies</Link> / {c.industry}</>} left={<><Badge dot tone={statusTone(c.status)} className="h-26!">{c.status}</Badge><span className="flex items-center gap-6 text-13 text-mute"><Icon name="globe" size={14} />{c.domain}</span></>} actions={open.length ? <NewDealButton /> : <Button dark icon="plus" onClick={() => openNewDeal({ companyId: c.id })}>New deal</Button>}>
      <div className="flex flex-col gap-16 lg:h-full">
        <div className="grid shrink-0 grid-cols-2 gap-16 lg:grid-cols-4">{[['ARR', c.arr ? usd(c.arr) : '—', `Owner ${personName(c.ownerId)}`], ['Open deals', String(open.length), `${usd(open.reduce((s, d) => s + d.value, 0))} total`], ['Employees', c.employees.toLocaleString('en-US'), c.city], ['Contacts', String(people.length), people[0]?.name ?? 'Add the first one']].map(([a, b, d]) => <Card key={a} className="px-18 py-14"><p className="text-12 text-mute">{a}</p><p className="mt-4 text-22 font-semibold tracking-[-.035em]">{b}</p><p className="text-11 text-mute">{d}</p></Card>)}</div>
        <div className="grid min-h-0 flex-1 gap-16 lg:grid-cols-[1fr_25rem]">
          <div className="flex min-h-0 flex-col gap-16">
            {mine.length ? <DealTable deals={mine} /> : <Card className="flex-1"><Empty icon="pipeline" title="No deals yet" body="Create one to start tracking this account." /></Card>}
            <Card className="scroll-thin min-h-160 flex-1 overflow-y-auto p-20"><CardTitle>Activity</CardTitle><div className="mt-14">{acts.map((a, i) => <ActivityRow key={a.id} a={a} last={i === acts.length - 1} />)}{!acts.length && <p className="text-13 text-mute">Nothing logged yet.</p>}</div></Card>
          </div>
          <div className="flex min-h-0 flex-col gap-16">
            <Card className="p-20"><CardTitle>People</CardTitle><ul className="mt-12 space-y-12">{people.map((p) => <li key={p.id}><Link to={`/contacts/${p.id}`} className="flex items-center gap-12"><Avatar id={p.id} size={34} /><span className="flex-1"><b className="block text-13 font-semibold">{p.name}</b><span className="text-12 text-mute">{p.title}</span></span>{p.role && <Badge>{p.role}</Badge>}</Link></li>)}{!people.length && <li className="text-13 text-mute">No contacts yet.</li>}</ul></Card>
            <Card className="flex-1 p-20"><CardTitle right={<Link to="/invoices" className="text-12 font-medium">All invoices</Link>}>Billing</CardTitle><ul className="mt-6">{bills.map((b) => <li key={b.id} className="hairline flex items-center gap-10 border-b py-11 text-13"><span className="flex-1 font-medium">{b.id}</span><Badge tone={b.status === 'Paid' ? 'green' : b.status === 'Overdue' ? 'red' : 'gray'}>{b.status}</Badge><span className="w-70 text-right font-semibold">{usd(b.amount)}</span></li>)}{!bills.length && <li className="pt-6 text-13 text-mute">No invoices yet.</li>}</ul></Card>
          </div>
        </div>
      </div>
    </Page>
  )
}
