import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { kindIcon } from '@/components/activity'
import { Page } from '@/components/shell'
import { Avatar, Badge, Button, Card, CardTitle, CheckBox, Disc, Empty, Field, Icon, Modal, Progress, Select } from '@/components/ui'
import { team } from '@/data/people'
import type { Task } from '@/data/types'
import { cx } from '@/lib/format'
import { personName, useCrm } from '@/store'

const tabs = ['Open', 'Mine', 'Completed'] as const
const dues = ['Today', 'Tomorrow', 'This week', 'Later'] as const
const tone = { High: 'pink', Medium: 'yellow', Low: 'gray' } as const

export default function Tasks() {
  const { tasks, toggleTask, addTask, set, deals, toast } = useCrm()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Open')
  const [prio, setPrio] = useState<'Any priority' | Task['priority']>('Any priority')
  const [form, setForm] = useState<{ title: string; due: Task['due']; priority: Task['priority']; assigneeId: string; dealId: string } | null>(null)
  const [quick, setQuick] = useState('')
  const rows = tasks.filter((t) => (tab === 'Completed' ? t.done : tab === 'Mine' ? !t.done && t.assigneeId === 'me' : !t.done) && (prio === 'Any priority' || t.priority === prio))
  const done = tasks.filter((t) => t.done).length
  return (
    <Page title="Tasks" sub={`${tasks.length - done} open · ${tasks.filter((t) => !t.done && t.due === 'Today').length} due today`} tabs={tabs} tab={tab} onTab={setTab}
      actions={<><Select icon="flag" value={prio} options={['Any priority', 'High', 'Medium', 'Low'] as const} onChange={setPrio} /><Button dark icon="plus" onClick={() => setForm({ title: '', due: 'Today', priority: 'Medium', assigneeId: 'me', dealId: '' })}>New task</Button></>}>
      <div className="grid gap-16 lg:h-full lg:grid-cols-[1fr_19rem]">
        <Card className="flex min-h-0 flex-col p-18">
          <form className="tile-solid flex h-48 shrink-0 items-center gap-12 rounded-full! pr-6 pl-18" onSubmit={(e) => { e.preventDefault(); if (!quick.trim()) return; addTask({ title: quick.trim() }); setQuick(''); setTab('Open') }}><Icon name="plus" size={16} className="text-mute" /><input aria-label="Quick add" value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Add a task for today and press Enter" className="flex-1 bg-transparent text-13 placeholder:text-mute" /><Button size="sm" dark type="submit">Add</Button></form>
          <div className="scroll-thin mt-10 min-h-0 flex-1 overflow-y-auto">
            {dues.map((d) => { const g = rows.filter((t) => t.due === d); return g.length > 0 && <section key={d} className="mb-10"><h2 className="px-6 pt-12 pb-6 text-12 font-medium text-mute">{d} · {g.length}</h2><AnimatePresence initial={false}>{g.map((t) => { const deal = deals.find((x) => x.id === t.dealId); return (
              <motion.div key={t.id} layout exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }} className="tile group mb-8 flex min-h-54 items-center gap-12 px-14 py-8"><CheckBox on={t.done} label={t.title} onChange={() => { toggleTask(t.id); toast(t.done ? 'Task reopened' : 'Task completed', t.title) }} size={20} /><Disc icon={kindIcon[t.kind]} size={28} /><span className="min-w-0 flex-1"><span className={cx('block truncate text-13 font-semibold', t.done && 'text-mute line-through')}>{t.title}</span>{deal && <Link to={`/deals/${deal.id}`} className="text-12 text-mute hover:text-ink">{deal.name}</Link>}</span><Badge tone={tone[t.priority]}>{t.priority}</Badge><Avatar id={t.assigneeId} size={26} /><button type="button" aria-label="Delete task" onClick={() => set({ tasks: tasks.filter((x) => x.id !== t.id) })} className="text-mute opacity-0 group-hover:opacity-100 hover:text-bad focus-visible:opacity-100"><Icon name="trash" size={15} /></button></motion.div>) })}</AnimatePresence></section> })}
            {!rows.length && <Empty icon="tasks" title="Nothing to do" body="No tasks match this view." />}
          </div>
        </Card>
        <div className="flex flex-col gap-16">
          <Card className="p-20"><CardTitle>Progress</CardTitle><p className="mt-12 text-36 font-semibold tracking-[-.045em]">{Math.round((done / Math.max(1, tasks.length)) * 100)}%</p><p className="text-12 text-mute">{done} of {tasks.length} tasks completed</p><Progress className="mt-14" height={7} value={(done / Math.max(1, tasks.length)) * 100} /></Card>
          <Card className="flex-1 p-20"><CardTitle>By person</CardTitle><ul className="mt-14 space-y-14">{team.map((p) => { const n = tasks.filter((t) => t.assigneeId === p.id && !t.done).length; return n > 0 && <li key={p.id} className="flex items-center gap-12"><Avatar id={p.id} size={30} /><span className="flex-1"><span className="flex justify-between text-13 font-medium"><span>{p.name}</span>{n}</span><Progress className="mt-5" value={n * 20} /></span></li> })}</ul></Card>
        </div>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title="New task">{form && <form className="space-y-14" onSubmit={(e) => { e.preventDefault(); addTask({ ...form, dealId: form.dealId || undefined }); setForm(null); setTab('Open'); toast('Task created', `${form.due} · ${personName(form.assigneeId)}`) }}>
        <Field label="Task"><input required className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-12"><Field label="Due"><select className="field" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value as Task['due'] })}>{dues.map((d) => <option key={d}>{d}</option>)}</select></Field><Field label="Priority"><select className="field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Task['priority'] })}>{Object.keys(tone).map((d) => <option key={d}>{d}</option>)}</select></Field><Field label="Assignee"><select className="field" value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>{team.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><Field label="Deal"><select className="field" value={form.dealId} onChange={(e) => setForm({ ...form, dealId: e.target.value })}><option value="">None</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field></div>
        <div className="flex justify-end gap-8 pt-4"><Button onClick={() => setForm(null)}>Cancel</Button><Button dark type="submit">Create task</Button></div></form>}</Modal>
    </Page>
  )
}
