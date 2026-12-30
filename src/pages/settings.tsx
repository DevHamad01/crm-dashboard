import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '@/brand'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Field, Modal, Progress, Toggle } from '@/components/ui'
import { team } from '@/data/people'
import { useCrm } from '@/store'

const tabs = ['Profile', 'Notifications', 'Team', 'Data'] as const
const prefs: [string, string, string][] = [['digest', 'Morning digest', 'Meetings, stalled deals and replies at 8:00'], ['mentions', 'Mentions', 'When someone tags you in a note'], ['dealAlerts', 'Deal alerts', 'Stage changes on deals you own'], ['assistant', `${brand.assistant} suggestions`, 'Next best steps and drafted replies'], ['weekly', 'Weekly report', 'A PDF summary every Monday']]

export default function Settings() {
  const { prefs: on, set, reset, toast } = useCrm()
  const navigate = useNavigate()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Profile')
  const [confirm, setConfirm] = useState(false)
  return (
    <Page title="Settings" sub="Workspace and account" tabs={tabs} tab={tab} onTab={setTab}>
      <div className="grid gap-16 lg:grid-cols-[1fr_22rem]">
        <Card className="p-24">
          {tab === 'Profile' && <><CardTitle>Profile</CardTitle><div className="mt-18 flex items-center gap-16"><Avatar id="me" size={72} ring /><div><p className="text-18 font-semibold tracking-[-.03em]">{brand.user}</p><p className="text-13 text-mute">{brand.role}</p></div></div><form className="mt-22 grid gap-14 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); toast('Profile saved') }}><Field label="Name"><input required className="field" defaultValue={brand.user} /></Field><Field label="Role"><input className="field" defaultValue={brand.role} /></Field><Field label="Email"><input required type="email" className="field" defaultValue={brand.email} /></Field><Field label="Time zone"><select className="field" defaultValue="Istanbul"><option>Istanbul</option><option>London</option><option>Karachi</option><option>New York</option></select></Field><div className="sm:col-span-2"><Button dark type="submit">Save changes</Button></div></form></>}
          {tab === 'Notifications' && <><CardTitle>Notifications</CardTitle><ul className="mt-10">{prefs.map(([k, a, b]) => <li key={k} className="hairline flex items-center gap-16 border-b py-15 last:border-0"><span className="flex-1"><b className="block text-13 font-semibold">{a}</b><span className="text-12 text-mute">{b}</span></span><Toggle on={!!on[k]} label={a} onChange={(v) => set({ prefs: { ...on, [k]: v } })} /></li>)}</ul></>}
          {tab === 'Team' && <><CardTitle sub={`${team.length} seats used`}>Team</CardTitle><ul className="mt-10">{team.map((t) => <li key={t.id} className="hairline flex items-center gap-14 border-b py-12 last:border-0"><Avatar id={t.id} size={34} /><span className="flex-1"><b className="block text-13 font-semibold">{t.name}</b><span className="text-12 text-mute">{t.title}</span></span><Badge tone={t.id === 'me' ? 'dark' : 'gray'}>{t.id === 'me' ? 'Owner' : 'Member'}</Badge></li>)}</ul></>}
          {tab === 'Data' && <><CardTitle>Demo data</CardTitle><p className="mt-8 max-w-480 text-13 leading-20 text-body">Everything you change is saved in this browser only. Resetting brings back the original deals, messages, events and tasks.</p><Button className="mt-16" icon="refresh" onClick={() => setConfirm(true)}>Reset demo data</Button></>}
        </Card>
        <Card className="self-start p-20"><CardTitle right={<Badge tone="violet">Growth</Badge>}>Plan</CardTitle><p className="mt-12 text-13 text-mute">8 of 12 seats in use</p><Progress className="mt-8" height={6} value={67} /><Button className="mt-18 w-full" onClick={() => navigate('/invoices')}>View invoices</Button></Card>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?" sub="Your changes in this browser will be lost." width={400}><div className="flex justify-end gap-8"><Button onClick={() => setConfirm(false)}>Cancel</Button><Button dark onClick={() => { reset(); setConfirm(false); toast('Demo data reset') }}>Reset</Button></div></Modal>
    </Page>
  )
}
