import { brand } from '@/brand'
import type { Activity, Conversation, Deal, Invoice, Notification, QuoteLine, StageId, Task, Ticket } from './types'

export interface StageMeta {
  id: StageId
  name: string
  color: string
  fill: number
  count: number
  sum: number
  weighted: number
  age: string
  added: number
}
/** Column totals from the reference; they include deals not shown as cards. */
export const stages: StageMeta[] = [
  { id: 'lead', name: 'Lead', color: '#8b8d99', fill: 24, count: 58, sum: 412000, weighted: 62000, age: 'Avg. age 6d', added: 79 },
  { id: 'qualified', name: 'Qualified', color: '#2f6fd0', fill: 43, count: 37, sum: 356000, weighted: 125000, age: 'Avg. age 14d', added: 75 },
  { id: 'proposal', name: 'Proposal', color: '#7a45cc', fill: 55, count: 24, sum: 268000, weighted: 134000, age: 'Avg. age 11d', added: 66 },
  { id: 'negotiation', name: 'Negotiation', color: '#dc9a2e', fill: 76, count: 15, sum: 164000, weighted: 121000, age: 'Avg. age 8d', added: 61 },
  { id: 'won', name: 'Closed won', color: '#1f8a62', fill: 95, count: 8, sum: 82000, weighted: 82000, age: '8 deals', added: 45 },
]
export const stageName = (id: StageId) => (id === 'lost' ? 'Lost' : stages.find((s) => s.id === id)!.name)
export const stageProb: Record<StageId, number> = { lead: 15, qualified: 35, proposal: 55, negotiation: 75, won: 100, lost: 0 }

export const seedDeals: Deal[] = [
  { id: 'payments-api', number: 1051, name: 'Payments API pilot', companyId: 'kitepay', contactId: 'arjun', ownerId: 'arjun', value: 9800, stage: 'lead', prob: 15, close: 'Jan 12', tag: { label: 'Inbound', tone: 'gray' }, type: 'New business' },
  { id: 'supply-chain', number: 1052, name: 'Supply chain suite', companyId: 'verdant', contactId: 'diego', ownerId: 'diego', value: 7500, stage: 'lead', prob: 10, close: 'Jan 20', tag: { label: 'Event', tone: 'gray' }, type: 'New business' },
  { id: 'team-plan', number: 1053, name: 'Team plan · 40 seats', companyId: 'solace', contactId: 'ivy', ownerId: 'noah', value: 12000, stage: 'lead', prob: 20, close: 'Jan 24', type: 'New business' },
  { id: 'bluepeak', number: 1046, name: 'Bluepeak expansion', companyId: 'bluepeak', contactId: 'mina', ownerId: 'karim', value: 18200, stage: 'qualified', prob: 35, close: 'Dec 30', tag: { label: 'Upsell', tone: 'blue' }, type: 'Expansion' },
  { id: 'studio', number: 1047, name: 'Studio workspace', companyId: 'orchard', contactId: 'clara', ownerId: 'sofia', value: 12400, stage: 'qualified', prob: 40, close: 'Jan 8', type: 'New business' },
  { id: 'clinics', number: 1048, name: '2 clinics pilot', companyId: 'pilot', contactId: 'grace', ownerId: 'daniel', value: 8000, stage: 'qualified', prob: 35, close: 'Jan 15', type: 'New business' },
  { id: 'lumen-rollout', number: 1044, name: 'Lumen Health rollout', companyId: 'lumen', contactId: 'grace', ownerId: 'daniel', value: 36500, stage: 'proposal', prob: 60, close: 'Dec 23', tag: { label: 'Hot', tone: 'pink' }, type: 'New business' },
  { id: 'analytics', number: 1049, name: 'Analytics add-on', companyId: 'quartz', contactId: 'sofia', ownerId: 'marcus', value: 14800, stage: 'proposal', prob: 55, close: 'Jan 4', type: 'Expansion' },
  { id: 'pos', number: 1050, name: 'POS integration', companyId: 'halo', contactId: 'henrik', ownerId: 'peter', value: 21000, stage: 'proposal', prob: 50, close: 'Jan 9', type: 'New business' },
  { id: 'northwind-renewal', number: 1042, name: 'Northwind renewal', companyId: 'northwind', contactId: 'peter', ownerId: 'elena', value: 48000, stage: 'negotiation', prob: 80, close: 'Dec 21', tag: { label: 'Renewal', tone: 'green' }, type: 'Renewal' },
  { id: 'atlas-seats', number: 1045, name: '120 seats', companyId: 'atlas', contactId: 'amara', ownerId: 'amara', value: 29900, stage: 'negotiation', prob: 70, close: 'Dec 27', type: 'Expansion' },
  { id: 'enterprise-license', number: 1038, name: 'Enterprise license', companyId: 'helix', contactId: 'daniel', ownerId: 'clara', value: 64000, stage: 'won', prob: 100, close: 'Dec 11', tag: { label: 'Won', tone: 'green' }, type: 'New business' },
  { id: 'agency', number: 1036, name: 'Agency plan', companyId: 'brandt', contactId: 'leo', ownerId: 'leo', value: 15900, stage: 'won', prob: 100, close: 'Dec 8', type: 'Renewal' },
  { id: 'starter', number: 1035, name: 'Starter plan', companyId: 'pine', contactId: 'tom', ownerId: 'karim', value: 2100, stage: 'won', prob: 100, close: 'Dec 5', type: 'New business' },
]
const seedByStage = (id: StageId) => seedDeals.filter((d) => d.stage === id)
/** Live totals for a column: the reference total plus whatever changed since. */
export function stageTotals(id: StageId, deals: Deal[]) {
  const meta = stages.find((s) => s.id === id)!
  const seed = seedByStage(id)
  const live = deals.filter((d) => d.stage === id)
  const sum = (l: Deal[]) => l.reduce((t, d) => t + d.value, 0)
  const weigh = (l: Deal[]) => l.reduce((t, d) => t + (d.value * d.prob) / 100, 0)
  return {
    count: meta.count + live.length - seed.length,
    sum: meta.sum + sum(live) - sum(seed),
    weighted: meta.weighted + weigh(live) - weigh(seed),
  }
}
export function pipelineTotals(deals: Deal[]) {
  const all = stages.map((s) => stageTotals(s.id, deals))
  return { count: all.reduce((t, s) => t + s.count, 0), sum: all.reduce((t, s) => t + s.sum, 0) }
}

export const seedActivities: Activity[] = [
  { id: 'a1', dealId: 'northwind-renewal', kind: 'email', title: 'Elena sent the revised proposal', body: 'Pricing v3 with 10% multi-year discount attached.', byId: 'elena', when: 'Today · 09:40', link: '/quotes/Q-2026-118' },
  { id: 'a2', dealId: 'northwind-renewal', kind: 'call', title: 'Call with Peter Lund, CFO', body: '32 min · Agreed on 3-year term, wants SSO in contract.', byId: 'elena', when: 'Yesterday · 16:05', badge: { label: 'Positive', tone: 'green' } },
  { id: 'a3', dealId: 'northwind-renewal', kind: 'meeting', title: 'Security review meeting', body: `Northwind IT, ${brand.short} team. Recording and notes saved.`, byId: 'marcus', when: 'Dec 15 · 11:00', link: '/meetings/atlas-renewal' },
  { id: 'a4', dealId: 'northwind-renewal', kind: 'stage', title: 'Stage moved to Negotiation', body: 'From Proposal, by Elena Novak.', byId: 'elena', when: 'Dec 14 · 10:12', badge: { label: 'Stage', tone: 'violet' } },
  { id: 'a5', dealId: 'northwind-renewal', kind: 'note', title: 'Note', body: 'Champion is Amara. Procurement needs the DPA before Dec 19.', byId: 'me', when: 'Dec 12 · 14:30' },
  { id: 'a6', dealId: 'northwind-renewal', kind: 'email', title: 'Peter opened the proposal', body: 'Viewed 4 times, spent 6 min on the pricing page.', byId: 'peter', when: 'Dec 10 · 08:12' },
  { id: 'a7', dealId: 'northwind-renewal', kind: 'file', title: 'Quote Q-2026-118.pdf', body: 'Version 3 · 184 KB', byId: 'elena', when: 'Dec 18 · 09:38', link: '/quotes/Q-2026-118' },
  { id: 'a8', dealId: 'northwind-renewal', kind: 'file', title: 'DPA-draft.docx', body: 'Legal draft · 62 KB', byId: 'me', when: 'Dec 17 · 13:02' },
]

export const seedConversations: Conversation[] = [
  {
    id: 'c1', contactId: 'amara', subject: 'Re: Q1 rollout plan', time: '09:42', unread: true, dealId: 'northwind-renewal', dealLabel: 'Deal · $48K', mention: true,
    participants: 'Amara Okafor, you and 2 others · 6 messages', viewed: 'Amara viewed Q1-rollout-plan.pdf 3 times', suggestions: ['Tuesday works, sending an invite', 'Share legal checklist'],
    messages: [
      { day: '', items: [
        { id: 'm1', fromId: 'amara', when: 'Yesterday 16:20', body: ['Hi! We reviewed the proposal with the team. Overall we are happy with the scope.', 'Two questions: can onboarding start in the first week of January, and is SSO part of the Growth plan?'] },
        { id: 'm2', fromId: 'me', when: 'Yesterday 17:55', body: ['Great to hear! Yes, onboarding can start Jan 6. SSO is included in Growth, no add-on needed.', 'I attached the rollout plan with weekly milestones.'], file: { name: 'Q1-rollout-plan.pdf', meta: 'PDF · 1.2 MB' } },
      ] },
      { day: 'Today', items: [{ id: 'm3', fromId: 'amara', when: 'Today 09:42', body: ['Sounds good. Can we move the kickoff to Tuesday so legal can join?'] }] },
    ],
  },
  { id: 'c2', contactId: 'daniel', subject: 'Pricing for 40 seats', time: '09:10', unread: true, dealId: 'enterprise-license', participants: 'Daniel Reyes and you · 3 messages', suggestions: ['Looks good, approving now', 'Can we hop on a quick call?'], messages: [{ day: 'Today', items: [{ id: 'm1', fromId: 'daniel', when: 'Today 09:10', body: ['Attached the updated quote with the annual discount. Let me know if finance needs anything else from our side.'], file: { name: 'Helix-40-seats.pdf', meta: 'PDF · 310 KB' } }] }] },
  { id: 'c3', contactId: 'sofia', subject: 'Demo follow-up', time: 'Yesterday', unread: false, dealId: 'analytics', participants: 'Sofia Marino and you · 2 messages', suggestions: ['Thanks, sharing with the team', 'Book a second demo'], messages: [{ day: '', items: [{ id: 'm1', fromId: 'sofia', when: 'Yesterday 15:02', body: ['Thanks for the walkthrough! Sharing notes with the product team, we should have feedback by Monday.'] }] }] },
  { id: 'c4', contactId: 'karim', subject: 'Contract redlines', time: 'Yesterday', unread: true, mention: true, dealId: 'atlas-seats', participants: 'Karim Haddad, you and legal · 4 messages', suggestions: ['Accepting both edits', 'Looping in legal'], messages: [{ day: '', items: [{ id: 'm1', fromId: 'karim', when: 'Yesterday 11:48', body: ['Two small edits on section 4. Otherwise ready to sign from our side.'], file: { name: 'MSA-redlines.docx', meta: 'DOCX · 88 KB' } }] }] },
  { id: 'c5', contactId: 'elena', subject: 'Intro: Lumen Health', time: 'Mon', unread: false, dealId: 'lumen-rollout', participants: 'Elena Novak, Peter and you · 2 messages', suggestions: ['Nice to meet you, Peter', 'Sharing my calendar'], messages: [{ day: '', items: [{ id: 'm1', fromId: 'elena', when: 'Mon 10:15', body: ['Looping in our ops lead, Peter, who owns the vendor review on the Lumen side.'] }] }] },
  { id: 'c6', contactId: 'leo', subject: 'Renewal question', time: 'Mon', unread: false, dealId: 'agency', participants: 'Leo Brandt and you · 1 message', suggestions: ['Yes, it is included', 'Let me check pricing'], messages: [{ day: '', items: [{ id: 'm1', fromId: 'leo', when: 'Mon 09:03', body: ['Is the analytics add-on included in the renewal price, or is it a separate line?'] }] }] },
  { id: 'c7', contactId: 'clara', subject: 'Workshop slots', time: 'Sun', unread: false, dealId: 'studio', participants: 'Clara Weiss and you · 3 messages', suggestions: ['Thursday 14:00 is perfect', 'Sharing the agenda'], messages: [{ day: '', items: [{ id: 'm1', fromId: 'clara', when: 'Sun 18:20', body: ['Thursday 14:00 works for our side. Sending the attendee list tomorrow morning.'] }] }] },
]
export const convoCompany: Record<string, string> = { c1: 'Northwind Co.', c2: 'Helix Bio', c3: 'Quartz HQ', c4: 'Atlas Freight', c5: 'Lumen Health', c6: 'Brandt & Co.', c7: 'Orchard Studio' }

export const seedTasks: Task[] = [
  { id: 't1', title: 'Send DPA and SSO addendum to Peter', due: 'Today', priority: 'High', done: false, assigneeId: 'me', dealId: 'northwind-renewal', kind: 'email' },
  { id: 't2', title: 'Prep Lumen vendor review deck', due: 'Today', priority: 'High', done: false, assigneeId: 'elena', dealId: 'lumen-rollout', kind: 'meeting' },
  { id: 't3', title: 'Call Karim about section 4 redlines', due: 'Today', priority: 'Medium', done: false, assigneeId: 'me', dealId: 'atlas-seats', kind: 'call' },
  { id: 't4', title: 'Log notes from Quartz demo', due: 'Today', priority: 'Low', done: true, assigneeId: 'noah', dealId: 'analytics', kind: 'note' },
  { id: 't5', title: 'Send Helix quote', due: 'Tomorrow', priority: 'High', done: false, assigneeId: 'daniel', dealId: 'enterprise-license', kind: 'email' },
  { id: 't6', title: 'Confirm workshop agenda with Clara', due: 'Tomorrow', priority: 'Medium', done: false, assigneeId: 'me', dealId: 'studio', kind: 'email' },
  { id: 't7', title: 'Qualify Kitepay API scope', due: 'This week', priority: 'Medium', done: false, assigneeId: 'arjun', dealId: 'payments-api', kind: 'call' },
  { id: 't8', title: 'Review POS integration estimate', due: 'This week', priority: 'Medium', done: false, assigneeId: 'peter', dealId: 'pos', kind: 'file' },
  { id: 't9', title: 'Draft Q1 territory plan', due: 'Later', priority: 'Low', done: false, assigneeId: 'marcus', kind: 'note' },
  { id: 't10', title: 'Clean up stalled leads over 14 days', due: 'Later', priority: 'Low', done: false, assigneeId: 'me', kind: 'task' },
]

export const seedQuoteLines: QuoteLine[] = [
  { id: 'q1', product: 'Growth plan · annual', note: 'Per seat, billed yearly', qty: 160, price: 300, discount: 10 },
  { id: 'q2', product: 'Growth plan · year 2', note: 'Price locked', qty: 160, price: 300, discount: 10 },
  { id: 'q3', product: 'SSO and audit log', note: 'Included in multi-year', qty: 1, price: 4800, discount: 100 },
  { id: 'q4', product: 'Priority support', note: '24/7, 1h response', qty: 1, price: 6000, discount: 50 },
  { id: 'q5', product: 'Onboarding · Portland', note: '2 workshops, remote', qty: 2, price: 1500, discount: 0 },
  { id: 'q6', product: 'Data migration', note: 'From legacy CRM', qty: 1, price: 2400, discount: 25 },
]

export const seedTickets: Ticket[] = [
  { id: 'T-482', subject: 'SSO login loops back to sign-in', contactId: 'amara', status: 'Open', priority: 'Urgent', age: '24 min', assigneeId: 'me', body: 'Since this morning three of our users are sent back to the sign-in page after Okta approves them.', replies: [{ byId: 'elena', when: '12 min ago', text: 'Thanks Amara, checking the SAML logs now.' }] },
  { id: 'T-481', subject: 'CSV import skips company names', contactId: 'daniel', status: 'Open', priority: 'High', age: '2h', assigneeId: 'noah', body: 'The import finishes without errors but the company column is empty for about 40 rows.', replies: [] },
  { id: 'T-479', subject: 'Add two seats to our plan', contactId: 'tom', status: 'Pending', priority: 'Normal', age: '5h', assigneeId: 'me', body: 'Can you add two more seats starting January? Same billing contact.', replies: [{ byId: 'me', when: '3h ago', text: 'Sure, sent you an updated quote to approve.' }] },
  { id: 'T-476', subject: 'Calendar sync shows wrong timezone', contactId: 'arjun', status: 'Open', priority: 'High', age: '1d', assigneeId: 'arjun', body: 'Events created from Mumbai show up 30 minutes early for our London team.', replies: [] },
  { id: 'T-471', subject: 'Invoice needs a PO number', contactId: 'leo', status: 'Pending', priority: 'Normal', age: '2d', assigneeId: 'marcus', body: 'Our procurement tool rejects invoices without a PO number. Please add PO-88120.', replies: [] },
  { id: 'T-468', subject: 'Webhook retries for failed events', contactId: 'mina', status: 'Solved', priority: 'Normal', age: '3d', assigneeId: 'noah', body: 'How many times do you retry a webhook and is there a way to replay one manually?', replies: [{ byId: 'noah', when: '2d ago', text: 'We retry 5 times over 24 hours. You can replay from Settings.' }] },
]

export const seedInvoices: Invoice[] = [
  { id: 'INV-2041', companyId: 'northwind', amount: 48000, issued: 'Dec 15', due: 'Jan 14', status: 'Sent' },
  { id: 'INV-2040', companyId: 'helix', amount: 64000, issued: 'Dec 11', due: 'Jan 10', status: 'Paid' },
  { id: 'INV-2039', companyId: 'brandt', amount: 15900, issued: 'Dec 8', due: 'Dec 22', status: 'Sent' },
  { id: 'INV-2038', companyId: 'pine', amount: 2100, issued: 'Dec 5', due: 'Dec 19', status: 'Paid' },
  { id: 'INV-2035', companyId: 'atlas', amount: 21600, issued: 'Nov 14', due: 'Dec 14', status: 'Overdue' },
  { id: 'INV-2033', companyId: 'bluepeak', amount: 11550, issued: 'Nov 10', due: 'Dec 10', status: 'Paid' },
  { id: 'INV-2042', companyId: 'orchard', amount: 12400, issued: '—', due: '—', status: 'Draft' },
]

export const seedNotifications: Notification[] = [
  { id: 'n1', icon: 'eye', title: 'Peter viewed Quote Q-2026-118', body: 'Fourth view, 6 min on pricing', when: '2h ago', read: false, link: '/quotes/Q-2026-118' },
  { id: 'n2', icon: 'mail', title: 'Amara replied to Q1 rollout plan', body: 'Wants to move the kickoff to Tuesday', when: '3h ago', read: false, link: '/inbox' },
  { id: 'n3', icon: 'cup', title: 'Enterprise license closed won', body: 'Clara Weiss · $64,000', when: 'Dec 11', read: true, link: '/deals/enterprise-license' },
  { id: 'n4', icon: 'warning', title: '7 deals have stalled', body: 'No activity in 14 days', when: 'Dec 10', read: true, link: '/pipeline' },
]
