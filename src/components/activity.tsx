import { Link } from 'react-router-dom'
import type { Activity, ActivityKind } from '@/data/types'
import { cx } from '@/lib/format'
import { personName, useCrm } from '@/store'
import { Avatar, Badge, Icon, type IconName } from './ui'

export const kindIcon: Record<ActivityKind, IconName> = { email: 'mail', call: 'phoneCall', meeting: 'video', stage: 'pipeline', note: 'copy', file: 'doc', task: 'tasks' }

export function ActivityRow({ a, last, showDeal }: { a: Activity; last?: boolean; showDeal?: boolean }) {
  const deal = useCrm((s) => s.deals.find((d) => d.id === a.dealId))
  const body = (
    <>
      <span className="flex shrink-0 flex-col items-center">
        <span className="grid size-32 place-items-center rounded-full bg-white/70"><Icon name={kindIcon[a.kind]} size={15} /></span>
        {!last && <span className="mt-4 w-px flex-1 bg-ink/8" />}
      </span>
      <span className="min-w-0 flex-1 pb-19">
        <span className="flex items-center gap-10"><span className="truncate text-13 leading-18 font-semibold">{a.title}</span>{a.badge && <Badge tone={a.badge.tone} className="h-18!">{a.badge.label}</Badge>}</span>
        <span className="block text-13 leading-20 text-body">{a.body}</span>
        <span className="mt-4 flex items-center gap-7 text-12 text-mute"><Avatar id={a.byId} size={18} />{personName(a.byId)}{showDeal && deal && <span>· {deal.name}</span>}</span>
      </span>
      <span className="shrink-0 text-12 text-mute">{a.when}</span>
    </>
  )
  const cls = cx('flex gap-14 rounded-12 px-2 transition-colors', a.link && 'hover:bg-white/25')
  return a.link ? <Link to={a.link} className={cls}>{body}</Link> : <div className={cls}>{body}</div>
}
