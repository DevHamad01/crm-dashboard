import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seedActivities, seedConversations, seedDeals, seedInvoices, seedNotifications, seedQuoteLines, seedTasks, seedTickets, stageName, stageProb } from '@/data/crm'
import { companies as seedCompanies, contacts as seedContacts, team } from '@/data/people'
import type { Activity, CalEvent, Company, Conversation, Deal, Invoice, Notification, Person, QuoteLine, Sequence, StageId, Task, Ticket } from '@/data/types'
import { seedEvents, seedSequences } from '@/data/work'
import { uid, usd } from '@/lib/format'

export interface Toast {
  id: string
  title: string
  body?: string
  busy?: boolean
}

interface Data {
  signedIn: boolean
  deals: Deal[]
  activities: Activity[]
  contacts: Person[]
  companies: Company[]
  conversations: Conversation[]
  tasks: Task[]
  events: CalEvent[]
  sequences: Sequence[]
  quoteLines: QuoteLine[]
  /** Overall discount set with the slider; null means "use the line discounts". */
  quoteOverall: number | null
  quoteStatus: 'Draft' | 'Sent' | 'Signed'
  tickets: Ticket[]
  invoices: Invoice[]
  notifications: Notification[]
  followed: string[]
  appliedUpdates: string[]
  prefs: Record<string, boolean>
}
const seed = (): Data => ({
  signedIn: false,
  deals: seedDeals,
  activities: seedActivities,
  contacts: seedContacts,
  companies: seedCompanies,
  conversations: seedConversations,
  tasks: seedTasks,
  events: seedEvents,
  sequences: seedSequences,
  quoteLines: seedQuoteLines,
  quoteOverall: null,
  quoteStatus: 'Draft',
  tickets: seedTickets,
  invoices: seedInvoices,
  notifications: seedNotifications,
  followed: [],
  appliedUpdates: [],
  prefs: { digest: true, mentions: true, dealAlerts: true, assistant: true, weekly: false },
})

interface Actions {
  set: (patch: Partial<Data>) => void
  reset: () => void
  addDeal: (d: Pick<Deal, 'name' | 'companyId' | 'value' | 'stage' | 'close' | 'ownerId' | 'type'>) => Deal
  moveDeal: (id: string, stage: StageId) => void
  updateDeal: (id: string, patch: Partial<Deal>) => void
  log: (a: Omit<Activity, 'id' | 'when' | 'byId'> & { byId?: string }) => void
  addTask: (t: Pick<Task, 'title'> & Partial<Task>) => void
  toggleTask: (id: string) => void
  sendMessage: (convoId: string, text: string) => void
  updateConversation: (id: string, patch: Partial<Conversation>) => void
  addEvent: (e: Omit<CalEvent, 'id'>) => void
  updateEvent: (id: string, patch: Partial<CalEvent>) => void
  removeEvent: (id: string) => void
  updateSequence: (id: string, patch: Partial<Sequence>) => void
}
interface Ui {
  toasts: Toast[]
  toast: (title: string, body?: string, ms?: number) => string
  busyToast: (title: string, body: string, done: () => void, ms?: number) => void
  dismiss: (id: string) => void
  cmdk: boolean
  setCmdk: (open: boolean) => void
  newDeal: null | { companyId?: string; stage?: StageId }
  openNewDeal: (preset?: { companyId?: string; stage?: StageId }) => void
  closeNewDeal: () => void
}

export const useCrm = create<Data & Actions & Ui>()(
  persist(
    (set, get) => ({
      ...seed(),
      set: (patch) => set(patch),
      reset: () => set({ ...seed(), signedIn: true }),
      addDeal: (d) => {
        const deal: Deal = {
          ...d,
          id: `deal-${uid()}`,
          number: Math.max(...get().deals.map((x) => x.number)) + 1,
          contactId: get().contacts.find((c) => c.companyId === d.companyId)?.id ?? 'amara',
          prob: stageProb[d.stage],
        }
        set((s) => ({ deals: [...s.deals, deal] }))
        get().log({ dealId: deal.id, kind: 'stage', title: 'Deal created', body: `${usd(deal.value)} in ${stageName(deal.stage)}.` })
        return deal
      },
      moveDeal: (id, stage) => {
        const deal = get().deals.find((d) => d.id === id)
        if (!deal || deal.stage === stage) return
        set((s) => ({ deals: [...s.deals.filter((d) => d.id !== id), { ...deal, stage, prob: stageProb[stage] }] }))
        get().log({ dealId: id, kind: 'stage', title: `Stage moved to ${stageName(stage)}`, body: `From ${stageName(deal.stage)}.`, badge: { label: 'Stage', tone: 'violet' } })
      },
      updateDeal: (id, patch) => set((s) => ({ deals: s.deals.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      log: (a) => set((s) => ({ activities: [{ byId: 'me', ...a, id: uid(), when: 'Just now' }, ...s.activities] })),
      addTask: (t) => set((s) => ({ tasks: [{ due: 'Today', priority: 'Medium', done: false, assigneeId: 'me', kind: 'task', ...t, id: uid() }, ...s.tasks] })),
      toggleTask: (id) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      sendMessage: (convoId, text) =>
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id !== convoId) return c
            const msg = { id: uid(), fromId: 'me', when: 'Just now', body: text.split(/\n+/).filter(Boolean) }
            const last = c.messages.at(-1)
            const messages = last?.day === 'Today' ? [...c.messages.slice(0, -1), { ...last, items: [...last.items, msg] }] : [...c.messages, { day: 'Today', items: [msg] }]
            return { ...c, messages, unread: false }
          }),
        })),
      updateConversation: (id, patch) => set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      addEvent: (e) => set((s) => ({ events: [...s.events, { ...e, id: uid() }] })),
      updateEvent: (id, patch) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
      updateSequence: (id, patch) => set((s) => ({ sequences: s.sequences.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),

      toasts: [],
      toast: (title, body, ms = 2800) => {
        const id = uid()
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, title, body }] }))
        setTimeout(() => get().dismiss(id), ms)
        return id
      },
      busyToast: (title, body, done, ms = 1300) => {
        const id = uid()
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, title, body, busy: true }] }))
        setTimeout(() => {
          get().dismiss(id)
          done()
        }, ms)
      },
      dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      cmdk: false,
      setCmdk: (cmdk) => set({ cmdk }),
      newDeal: null,
      openNewDeal: (preset = {}) => set({ newDeal: preset }),
      closeNewDeal: () => set({ newDeal: null }),
    }),
    {
      name: 'mo-crm-demo',
      version: 1,
      partialize: (s) => Object.fromEntries(Object.keys(seed()).map((k) => [k, s[k as keyof Data]])) as unknown as Data & Actions & Ui,
    },
  ),
)

export const personName = (id: string) =>
  team.find((t) => t.id === id)?.name ?? useCrm.getState().contacts.find((c) => c.id === id)?.name ?? 'Unknown'
export const companyName = (id: string) => useCrm.getState().companies.find((c) => c.id === id)?.name ?? '—'
