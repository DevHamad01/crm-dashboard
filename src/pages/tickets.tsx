import { useState } from 'react'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, Empty, SearchField, Select } from '@/components/ui'
import { team } from '@/data/people'
import type { Ticket } from '@/data/types'
import { cx } from '@/lib/format'
import { companyName, personName, useCrm } from '@/store'

const tabs = ['All', 'Open', 'Pending', 'Solved'] as const
const pTone = { Urgent: 'red', High: 'yellow', Normal: 'gray' } as const
const sTone = { Open: 'blue', Pending: 'yellow', Solved: 'green' } as const

export default function Tickets() {
  const { tickets, set, contacts, toast } = useCrm()
  const [tab, setTab] = useState<(typeof tabs)[number]>('All')
  const [q, setQ] = useState('')
  const [id, setId] = useState(tickets[0]?.id)
  const [text, setText] = useState('')
  const rows = tickets.filter((t) => (tab === 'All' || t.status === tab) && `${t.subject} ${t.id}`.toLowerCase().includes(q.toLowerCase()))
  const t = rows.find((x) => x.id === id) ?? rows[0]
  const who = contacts.find((c) => c.id === t?.contactId)
  const patch = (p: Partial<Ticket>) => set({ tickets: tickets.map((x) => (x.id === t.id ? { ...x, ...p } : x)) })
  return (
    <Page title="Tickets" sub={`${tickets.filter((x) => x.status === 'Open').length} open · first reply in 14 min`} tabs={tabs} tab={tab} onTab={setTab} left={<SearchField value={q} onChange={setQ} placeholder="Search tickets..." className="w-220" />}>
      <div className="grid gap-16 lg:h-full lg:grid-cols-[430fr_868fr]">
        <Card className="scroll-none overflow-y-auto p-13"><ul className="space-y-8">{rows.map((x) => <li key={x.id}><button type="button" onClick={() => { setId(x.id); setText('') }} aria-current={x.id === t?.id} className={cx('w-full rounded-16 px-14 py-12 text-left transition', x.id === t?.id ? 'tile-solid' : 'hover:bg-white/35')}><span className="flex justify-between text-11 text-mute">{x.id}<span>{x.age}</span></span><b className="mt-2 block truncate text-13 font-semibold">{x.subject}</b><span className="mt-8 flex items-center gap-8 text-12 text-mute"><Avatar id={x.contactId} size={20} /><span className="flex-1 truncate">{personName(x.contactId)}</span><Badge tone={pTone[x.priority]}>{x.priority}</Badge><Badge dot tone={sTone[x.status]}>{x.status}</Badge></span></button></li>)}</ul>{!rows.length && <Empty icon="tickets" title="No tickets" body="Nothing matches this view." />}</Card>
        {t ? <Card className="flex min-h-440 flex-col p-22 lg:min-h-0">
          <div className="flex flex-wrap items-start justify-between gap-12"><div><p className="text-12 text-mute">{t.id} · opened {t.age} ago</p><h2 className="text-20 font-semibold tracking-[-.03em]">{t.subject}</h2></div><div className="flex gap-8"><Select size="sm" value={personName(t.assigneeId)} options={team.map((m) => m.name)} onChange={(n) => { patch({ assigneeId: team.find((m) => m.name === n)!.id }); toast('Reassigned', n) }} /><Select size="sm" value={t.status} options={['Open', 'Pending', 'Solved'] as const} onChange={(s) => { patch({ status: s }); toast(`Marked as ${s.toLowerCase()}`, t.subject) }} /></div></div>
          <div className="scroll-thin mt-18 min-h-0 flex-1 space-y-14 overflow-y-auto">
            {[{ byId: t.contactId, when: `${t.age} ago`, text: t.body }, ...t.replies].map((r, i) => <div key={i} className="flex gap-12"><Avatar id={r.byId} size={30} /><div className="min-w-0 flex-1"><p className="text-13 font-semibold">{personName(r.byId)}<span className="ml-8 text-11 font-normal text-mute">{r.when}{i === 0 && who && ` · ${companyName(who.companyId)}`}</span></p><p className="tile mt-5 px-14 py-11 text-13 leading-20 text-body">{r.text}</p></div></div>)}
          </div>
          <form className="tile-solid mt-16 p-12" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; patch({ replies: [...t.replies, { byId: 'me', when: 'Just now', text: text.trim() }], status: t.status === 'Open' ? 'Pending' : t.status }); setText(''); toast(`Reply sent to ${personName(t.contactId).split(' ')[0]}`) }}><textarea rows={2} aria-label="Reply" className="w-full resize-none bg-transparent px-4 text-13 placeholder:text-faint" placeholder="Write a reply..." value={text} onChange={(e) => setText(e.target.value)} /><div className="flex justify-between"><Button size="sm" icon="sparkles" onClick={() => setText(`Hi ${personName(t.contactId).split(' ')[0]}, thanks for reporting this. We found the cause and a fix is rolling out today. I will confirm here once it is live.`)}>Smart reply</Button><Button size="sm" dark type="submit" icon="plain">Reply</Button></div></form>
        </Card> : <Card><CardTitle>{''}</CardTitle></Card>}
      </div>
    </Page>
  )
}
