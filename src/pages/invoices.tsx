import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '@/components/shell'
import { Badge, Button, Card, Field, MenuItem, Modal, Monogram, Popover, IconButton, SearchField } from '@/components/ui'
import type { Invoice } from '@/data/types'
import { download, toCsv, usd } from '@/lib/format'
import { companyName, useCrm } from '@/store'

const tabs = ['All', 'Paid', 'Sent', 'Overdue', 'Draft'] as const
const tone = { Paid: 'green', Sent: 'blue', Overdue: 'red', Draft: 'gray' } as const

export default function Invoices() {
  const { invoices, companies, set, toast } = useCrm()
  const [tab, setTab] = useState<(typeof tabs)[number]>('All')
  const [q, setQ] = useState('')
  const [form, setForm] = useState<{ companyId: string; amount: string } | null>(null)
  const rows = invoices.filter((i) => (tab === 'All' || i.status === tab) && `${i.id} ${companyName(i.companyId)}`.toLowerCase().includes(q.toLowerCase()))
  const sum = (s?: Invoice['status']) => invoices.filter((i) => !s || i.status === s).reduce((t, i) => t + i.amount, 0)
  const mark = (id: string, status: Invoice['status']) => { set({ invoices: invoices.map((i) => (i.id === id ? { ...i, status, ...(i.issued === '—' && { issued: 'Dec 18', due: 'Jan 17' }) } : i)) }); toast(`${id} marked as ${status.toLowerCase()}`) }
  return (
    <Page title="Invoices" sub={`${invoices.length} this quarter`} tabs={tabs} tab={tab} onTab={setTab} left={<SearchField value={q} onChange={setQ} placeholder="Search invoices..." className="w-220" />}
      actions={<><Button icon="download" onClick={() => { download('invoices.csv', toCsv([['Invoice', 'Company', 'Amount', 'Issued', 'Due', 'Status'], ...rows.map((i) => [i.id, companyName(i.companyId), i.amount, i.issued, i.due, i.status])])); toast('Export ready', `${rows.length} invoices`) }}>Export</Button><Button dark icon="plus" onClick={() => setForm({ companyId: 'northwind', amount: '' })}>New invoice</Button></>}>
      <div className="flex flex-col gap-16 lg:h-full">
        <div className="grid shrink-0 grid-cols-2 gap-16 lg:grid-cols-4">{[['Billed', sum(), 'All invoices'], ['Collected', sum('Paid'), 'Paid in full'], ['Outstanding', sum('Sent'), 'Waiting for payment'], ['Overdue', sum('Overdue'), 'Follow up today']].map(([a, b, c]) => <Card key={a} className="px-18 py-15"><p className="text-12 text-mute">{a}</p><p className={`mt-3 text-24 font-semibold tracking-[-.04em] ${a === 'Overdue' && Number(b) ? 'text-bad' : ''}`}>{usd(Number(b))}</p><p className="text-11 text-mute">{c}</p></Card>)}</div>
        <Card className="scroll-thin min-h-0 flex-1 overflow-auto px-20 pb-10"><table className="w-full min-w-720 text-13"><thead><tr className="text-left text-12 text-mute">{['Invoice', 'Company', 'Issued', 'Due', 'Status', 'Amount', ''].map((h) => <th key={h} className="py-14 font-normal">{h}</th>)}</tr></thead><tbody>{rows.map((i) => <tr key={i.id} className="hairline border-t"><td className="py-11 font-semibold">{i.id}</td><td><Link to={`/companies/${i.companyId}`} className="flex items-center gap-10"><Monogram size={28}>{companyName(i.companyId)[0]}</Monogram>{companyName(i.companyId)}</Link></td><td className="text-body">{i.issued}</td><td className="text-body">{i.due}</td><td><Badge dot tone={tone[i.status]}>{i.status}</Badge></td><td className="num font-semibold">{usd(i.amount)}</td><td className="text-right"><Popover trigger={({ toggle }) => <IconButton icon="dots" label={`Actions for ${i.id}`} size={30} onClick={toggle} />}>{i.status === 'Draft' && <MenuItem icon="plain" onClick={() => mark(i.id, 'Sent')}>Send invoice</MenuItem>}{i.status !== 'Paid' && <MenuItem icon="check" onClick={() => mark(i.id, 'Paid')}>Mark as paid</MenuItem>}{(i.status === 'Sent' || i.status === 'Overdue') && <MenuItem icon="bell" onClick={() => toast('Reminder sent', companyName(i.companyId))}>Send reminder</MenuItem>}<MenuItem icon="trash" danger onClick={() => { set({ invoices: invoices.filter((x) => x.id !== i.id) }); toast(`${i.id} deleted`) }}>Delete</MenuItem></Popover></td></tr>)}</tbody></table>{!rows.length && <p className="py-60 text-center text-13 text-mute">No invoices here.</p>}</Card>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title="New invoice" sub="Saved as a draft first.">{form && <form className="space-y-14" onSubmit={(e) => { e.preventDefault(); const id = `INV-${Math.max(2042, ...invoices.map((i) => Number(i.id.slice(4)))) + 1}`; set({ invoices: [{ id, companyId: form.companyId, amount: Number(form.amount), issued: '—', due: '—', status: 'Draft' }, ...invoices] }); setForm(null); toast('Invoice created', id) }}><Field label="Company"><select className="field" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Field label="Amount (USD)"><input required type="number" min={1} className="field" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field><div className="flex justify-end gap-8"><Button onClick={() => setForm(null)}>Cancel</Button><Button dark type="submit">Create draft</Button></div></form>}</Modal>
    </Page>
  )
}
