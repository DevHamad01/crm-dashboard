import { useState } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '@/brand'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Icon, MenuItem, Popover, type IconName } from '@/components/ui'
import type { QuoteLine } from '@/data/types'
import { cx, uid, usd } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

const tabs = ['Edit', 'Preview', 'Versions'] as const
const templates = { 'Enterprise · 2 years': 24, 'Growth · 1 year': 12, 'Starter · monthly': 1 } as const
const versions = [
  { v: 'v3', name: 'Multi-year option, SSO included', total: null as number | null, by: 'me', when: 'Dec 18, 09:38' },
  { v: 'v2', name: 'Added Portland onboarding', total: 51000, by: 'elena', when: 'Dec 16, 14:10' },
  { v: 'v1', name: 'Renewal at list price', total: 48000, by: 'elena', when: 'Dec 12, 11:02' },
]
const amount = (l: QuoteLine) => l.qty * l.price * (1 - l.discount / 100)

function SettingRow({ icon, label, value, options, onPick }: { icon: IconName; label: string; value: string; options: [string, string][]; onPick: (id: string) => void }) {
  return (
    <Popover width={240} trigger={({ toggle }) => (
      <button type="button" onClick={toggle} className="tile flex h-40 w-full items-center gap-10 px-13 text-13 hover:bg-white/60" aria-label={`${label}: ${value}`}>
        <Icon name={icon} size={15} className="text-mute" /><span className="w-64 text-left text-mute">{label}</span><span className="flex-1 truncate text-left font-medium">{value}</span><Icon name="down" size={12} className="text-faint" />
      </button>
    )} className="scroll-thin max-h-300 overflow-y-auto">
      {options.map(([id, name]) => <MenuItem key={id} active={name === value} onClick={() => onPick(id)}>{name}</MenuItem>)}
    </Popover>
  )
}

export default function QuotePage() {
  const { quoteLines, quoteOverall, quoteStatus, set, toast, busyToast, deals, contacts, log } = useCrm()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Edit')
  const [dealId, setDealId] = useState('northwind-renewal')
  const [contactId, setContactId] = useState('peter')
  const [template, setTemplate] = useState<keyof typeof templates>('Enterprise · 2 years')
  const deal = deals.find((d) => d.id === dealId) ?? deals[0]
  const contact = contacts.find((c) => c.id === contactId)!
  const edit = tab === 'Edit' && quoteStatus === 'Draft'

  const subtotal = quoteLines.reduce((s, l) => s + l.qty * l.price, 0)
  const lineNet = quoteLines.reduce((s, l) => s + amount(l), 0)
  const linePct = subtotal ? (1 - lineNet / subtotal) * 100 : 0
  const pct = quoteOverall ?? linePct
  const total = quoteOverall === null ? lineNet : subtotal * (1 - quoteOverall / 100)
  const change = (id: string, patch: Partial<QuoteLine>) => set({ quoteLines: quoteLines.map((l) => (l.id === id ? { ...l, ...patch } : l)), quoteOverall: null })
  const [focused, setFocused] = useState('')
  const num = (l: QuoteLine, k: 'qty' | 'price' | 'discount') => {
    const shown = k === 'price' ? usd(l.price) : k === 'discount' ? `${l.discount}%` : String(l.qty)
    if (!edit) return <span className="num px-4">{shown}</span>
    // Plain number while typing, formatted value otherwise.
    const key = `${l.id}-${k}`
    return <input inputMode="decimal" aria-label={`${l.product} ${k}`} value={focused === key ? String(l[k]) : shown} onFocus={(e) => { const el = e.currentTarget; setFocused(key); requestAnimationFrame(() => el.select()) }} onBlur={() => setFocused('')} onChange={(e) => change(l.id, { [k]: Math.min(k === 'discount' ? 100 : 1e7, Number(e.target.value.replace(/[^\d.]/g, '')) || 0) })} className="num w-72 rounded-8 border border-transparent bg-transparent px-4 py-3 text-right hover:bg-white/50 focus:border-ink/20 focus:bg-white" />
  }

  const send = () => busyToast('Sending for signature...', `To ${contact.name} · ${usd(total)}`, () => {
    set({ quoteStatus: 'Sent' })
    log({ dealId: deal.id, kind: 'email', title: 'Quote sent for signature', body: `Q-2026-118 · ${usd(total)}`, link: '/quotes/Q-2026-118' })
    toast('Sent for signature', `${contact.name} will get an email`)
  })
  const steps: { label: string; sub: string; who: string; state: 'done' | 'wait' | 'idle' }[] = [
    { label: 'Sales manager', sub: 'Approved · Dec 17, 16:40', who: 'clara', state: 'done' },
    { label: 'Finance', sub: 'Approved · Dec 18, 09:12', who: 'marcus', state: 'done' },
    { label: 'Customer signature', sub: quoteStatus === 'Signed' ? 'Signed just now' : `Waiting for ${contact.name}`, who: contactId, state: quoteStatus === 'Signed' ? 'done' : 'wait' },
    { label: 'Countersign', sub: `${brand.user} · after customer`, who: 'me', state: quoteStatus === 'Signed' ? 'wait' : 'idle' },
  ]
  const done = steps.filter((s) => s.state === 'done').length

  return (
    <Page
      title="Quote Q-2026-118" sub={<><Link to="/pipeline">Pipeline</Link> / <Link to={`/deals/${deal.id}`}>{deal.name}</Link> / Quote</>}
      tabs={tabs} tab={tab} onTab={setTab}
      left={<Badge dot tone={quoteStatus === 'Draft' ? 'gray' : quoteStatus === 'Sent' ? 'blue' : 'green'} className="h-26! px-11!">{quoteStatus} · v3</Badge>}
      actions={<>
        <Button icon="download" onClick={() => window.print()}>Download PDF</Button>
        <Button icon="link" onClick={() => { navigator.clipboard?.writeText(location.href).catch(() => {}); toast('Link copied') }}>Copy link</Button>
        {quoteStatus === 'Draft' ? <Button dark icon="pen" onClick={send}>Send for signature</Button> : quoteStatus === 'Sent' ? <Button dark icon="check" onClick={() => { set({ quoteStatus: 'Signed' }); toast('Marked as signed', contact.name) }}>Mark as signed</Button> : <Button dark icon="refresh" onClick={() => set({ quoteStatus: 'Draft' })}>Back to draft</Button>}
      </>}
    >
      <div className="grid gap-16 lg:h-full lg:grid-cols-[968fr_330fr]">
        {tab === 'Versions' ? (
          <Card className="p-24"><CardTitle sub="newest first">Version history</CardTitle>
            <ul className="mt-14">{versions.map((v) => <li key={v.v} className="hairline flex items-center gap-14 border-t py-16 text-13"><Badge tone={v.total === null ? 'dark' : 'gray'}>{v.v}</Badge><span className="flex-1"><b className="block font-semibold">{v.name}</b><span className="text-12 text-mute">{personName(v.by)} · {v.when}</span></span><b className="font-semibold">{usd(v.total ?? total)}</b></li>)}</ul>
          </Card>
        ) : (
          <Card className="print-area flex min-h-0 flex-col p-30 pt-24 pb-28">
            <div className="flex flex-wrap items-start justify-between gap-16">
              <div className="flex items-center gap-14"><span className="grid size-44 place-items-center rounded-12 bg-ink text-18 font-semibold text-white">{brand.short[0].toLowerCase()}</span><div><p className="text-20 leading-26 font-semibold tracking-[-.03em]">Quote</p><p className="text-12 text-mute">Q-2026-118 · version 3</p></div></div>
              <dl className="flex gap-26 pt-6">{[['Issued', 'Dec 18, 2026'], ['Valid until', 'Jan 12, 2027'], ['Currency', 'USD']].map(([a, b]) => <div key={a}><dt className="text-11 text-mute">{a}</dt><dd className="text-13 font-semibold">{b}</dd></div>)}</dl>
            </div>
            <div className="mt-24 grid gap-20 sm:grid-cols-3">
              {[['From', `${brand.name} Inc.`, `${brand.user} · ${brand.role}`, brand.email], ['Bill to', companyName(deal.companyId), `${contact.name} · ${contact.title}`, '1200 Pine St, Seattle, WA'], ['Ship to', `${companyName(deal.companyId)} · IT`, 'Sofia Marino', 'it@northwind.co']].map(([a, b, c, d]) => <div key={a} className="well min-h-90 px-14 py-12 text-12 leading-18"><p className="text-11 text-mute">{a}</p><p className="text-13 font-semibold">{b}</p><p className="text-body">{c}</p><p className="text-body">{d}</p></div>)}
            </div>
            <div className="scroll-thin relative mt-20 min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-640 text-13">
                <thead><tr className="text-12 text-mute"><th className="pb-9 pl-3 text-left font-normal">Product</th>{['Qty', 'Unit price', 'Discount', 'Amount'].map((h) => <th key={h} className={cx('pr-4 pb-9 text-right font-normal', h === 'Discount' ? 'w-100' : 'w-120')}>{h}</th>)}</tr></thead>
                <tbody>
                  {quoteLines.map((l) => (
                    <tr key={l.id} className="hairline group border-t">
                      <td className="py-10 pl-3">{edit ? <input aria-label="Product" value={l.product} onChange={(e) => change(l.id, { product: e.target.value })} className="block w-full bg-transparent leading-17 font-semibold" /> : <span className="block leading-17 font-semibold">{l.product}</span>}<span className="block text-11 leading-16 text-mute">{l.note}</span></td>
                      <td className="text-right">{num(l, 'qty')}</td>
                      <td className="text-right">{num(l, 'price')}</td>
                      <td className="text-right">{num(l, 'discount')}</td>
                      <td className="num pr-4 text-right font-semibold">{usd(amount(l))}</td>
                      {edit && <td className="w-0 p-0"><button type="button" aria-label={`Remove ${l.product}`} onClick={() => set({ quoteLines: quoteLines.filter((x) => x.id !== l.id), quoteOverall: null })} className="absolute -ml-112 -mt-7 text-mute opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Icon name="trash" size={14} /></button></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
              {edit && <button type="button" onClick={() => set({ quoteLines: [...quoteLines, { id: uid(), product: 'New item', note: 'Custom line', qty: 1, price: 500, discount: 0 }] })} className="hairline flex w-full items-center gap-6 border-t py-9 pl-3 text-12 font-medium text-mute hover:text-ink"><Icon name="plus" size={14} />Add line</button>}
            </div>
            <div className="mt-14 flex shrink-0 flex-col items-stretch gap-20 md:flex-row md:items-end">
              <div className="well flex-1 px-14 py-13"><p className="text-13 font-semibold">Terms</p><p className="mt-5 text-12 leading-18 text-mute">Net 30 from invoice date. Prices lock for {templates[template]} months. Seats can be added at the same unit price. Cancellation needs 60 days notice before renewal.</p></div>
              <dl className="num w-full space-y-5 text-12 md:w-300">
                <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd className="font-medium">{usd(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-mute">Discounts</dt><dd className="font-medium">−{usd(subtotal - total)}</dd></div>
                <div className="flex justify-between"><dt className="text-mute">Tax (0%)</dt><dd className="font-medium">$0</dd></div>
                <div className="hairline flex items-center justify-between border-t pt-10"><dt className="text-14 font-semibold">Total</dt><dd className="text-22 font-semibold tracking-[-.035em]">{usd(total)}</dd></div>
              </dl>
            </div>
          </Card>
        )}

        <div className="flex min-h-0 flex-col gap-14">
          <Card className="shrink-0 px-18 pt-16 pb-12">
            <CardTitle>Settings</CardTitle>
            <div className="mt-10 space-y-10 *:flex!">
              <SettingRow icon="dollar" label="Deal" value={deal.name} options={deals.map((d) => [d.id, d.name])} onPick={setDealId} />
              <SettingRow icon="user" label="Contact" value={contact.name} options={contacts.map((c) => [c.id, c.name])} onPick={setContactId} />
              <SettingRow icon="template" label="Template" value={template} options={Object.keys(templates).map((t) => [t, t])} onPick={(t) => setTemplate(t as keyof typeof templates)} />
            </div>
            <label className="mt-11 block text-13 font-medium">
              <span className="flex justify-between"><span>Overall discount</span><span className="font-semibold">{pct.toFixed(1)}%</span></span>
              <input type="range" min={0} max={30} step={0.1} value={Math.min(30, pct)} disabled={quoteStatus !== 'Draft'} onChange={(e) => set({ quoteOverall: Number(e.target.value) })} className="range mt-6" style={{ ['--v' as string]: `${Math.min(100, (pct / 30) * 100)}%` }} />
              <span className="mt-6 flex justify-between text-11 font-normal text-mute"><span>0%</span><span className={cx(pct > 15 && 'text-warn')}>Approval needed above 15%</span></span>
            </label>
            {quoteOverall !== null && <button type="button" className="mt-6 text-12 font-medium" onClick={() => set({ quoteOverall: null })}>Use line discounts instead</button>}
          </Card>
          <Card className="scroll-thin flex min-h-0 flex-1 flex-col overflow-y-auto p-18">
            <CardTitle right={<Badge className="bg-ink/7!">{done} of 4</Badge>}>Approval and signing</CardTitle>
            <ul className="mt-10 space-y-10">
              {steps.map((s) => <li key={s.label} className="flex items-center gap-11"><span className={cx('grid size-24 place-items-center rounded-full', s.state === 'done' ? 'bg-ink text-white' : s.state === 'wait' ? 'bg-warn-bg text-[#c8921c]' : 'bg-ink/5 text-faint')}><Icon name={s.state === 'done' ? 'check' : s.state === 'wait' ? 'clock' : 'pen'} size={14} /></span><span className="min-w-0 flex-1"><b className="block text-13 leading-16 font-semibold">{s.label}</b><span className="block truncate text-11 text-mute">{s.sub}</span></span><Avatar id={s.who} size={22} /></li>)}
            </ul>
            <p className="hairline mt-10 flex items-center gap-10 border-y py-10 text-12 text-mute"><Icon name="eye" size={14} />Viewed 4 times · last by Peter Lund 2h ago</p>
            <h3 className="mt-12 text-14 font-semibold">Versions</h3>
            <ul className="mt-12 space-y-14">
              {versions.map((v) => <li key={v.v}><button type="button" onClick={() => setTab('Versions')} className={cx('flex w-full items-center gap-10 text-left text-12', v.total === null ? 'font-medium' : 'text-mute')}><Badge tone={v.total === null ? 'dark' : 'gray'}>{v.v}</Badge><span className="min-w-0 flex-1 truncate">{v.name}</span><span className={cx(v.total === null && 'font-semibold')}>{usd(v.total ?? total)}</span></button></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  )
}
