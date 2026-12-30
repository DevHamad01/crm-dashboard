import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { stages } from '@/data/crm'
import { team } from '@/data/people'
import type { Deal, StageId } from '@/data/types'
import { usd } from '@/lib/format'
import { useCrm } from '@/store'
import { Button, Field, Modal } from './ui'

const pretty = (iso: string) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Jan 31')

export function NewDealModal() {
  const { newDeal, closeNewDeal, addDeal, companies, toast } = useCrm()
  const navigate = useNavigate()
  const blank = { name: '', companyId: 'northwind', value: '', stage: 'lead' as StageId, close: '2027-01-31', ownerId: 'me', type: 'New business' as Deal['type'] }
  const [f, setF] = useState(blank)
  useEffect(() => {
    if (newDeal) setF({ ...blank, ...newDeal })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newDeal])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const deal = addDeal({ ...f, name: f.name.trim(), value: Number(f.value), close: pretty(f.close) })
    closeNewDeal()
    toast('Deal created', `${deal.name} · ${usd(deal.value)}`)
    navigate(`/deals/${deal.id}`)
  }
  return (
    <Modal open={!!newDeal} onClose={closeNewDeal} title="New deal" sub="Add it to the pipeline, details can come later.">
      <form onSubmit={submit} className="space-y-14">
        <Field label="Deal name"><input required className="field" placeholder="e.g. Team plan · 25 seats" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-12">
          <Field label="Company"><select className="field" value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Value (USD)"><input required type="number" min={1} className="field" placeholder="12000" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></Field>
          <Field label="Stage"><select className="field" value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value as StageId })}>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Expected close"><input type="date" className="field" value={f.close} onChange={(e) => setF({ ...f, close: e.target.value })} /></Field>
          <Field label="Owner"><select className="field" value={f.ownerId} onChange={(e) => setF({ ...f, ownerId: e.target.value })}>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          <Field label="Type"><select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Deal['type'] })}>{['New business', 'Expansion', 'Renewal'].map((t) => <option key={t}>{t}</option>)}</select></Field>
        </div>
        <div className="flex justify-end gap-8 pt-6">
          <Button onClick={closeNewDeal}>Cancel</Button>
          <Button dark type="submit" icon="plus">Create deal</Button>
        </div>
      </form>
    </Modal>
  )
}
