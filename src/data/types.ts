export type Tone = 'green' | 'red' | 'pink' | 'yellow' | 'blue' | 'violet' | 'gray' | 'dark'
export type StageId = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'

export interface Person {
  id: string
  name: string
  avatar: string
  title: string
  companyId: string
  email: string
  phone: string
  location: string
  tz: string
  status: 'Customer' | 'Lead' | 'Prospect'
  role?: string
  tags: string[]
  ltv: number
  emails: number
  health: number
  lastContact: string
  ownerId: string
}

export interface Company {
  id: string
  name: string
  industry: string
  city: string
  employees: number
  status: 'Customer' | 'Prospect' | 'Churn risk'
  ownerId: string
  arr: number
  domain: string
}

export interface Deal {
  id: string
  number: number
  name: string
  companyId: string
  contactId: string
  ownerId: string
  value: number
  stage: StageId
  prob: number
  close: string
  tag?: { label: string; tone: Tone }
  type: 'New business' | 'Expansion' | 'Renewal'
}

export type ActivityKind = 'email' | 'call' | 'meeting' | 'stage' | 'note' | 'file' | 'task'
export interface Activity {
  id: string
  dealId?: string
  contactId?: string
  kind: ActivityKind
  title: string
  body: string
  byId: string
  when: string
  badge?: { label: string; tone: Tone }
  link?: string
}

export interface Message {
  id: string
  fromId: string
  when: string
  body: string[]
  file?: { name: string; meta: string }
}
export interface Conversation {
  id: string
  contactId: string
  subject: string
  time: string
  unread: boolean
  starred?: boolean
  mention?: boolean
  dealId?: string
  dealLabel?: string
  participants: string
  viewed?: string
  suggestions: string[]
  messages: { day: string; items: Message[] }[]
}

export type EventColor = 'gray' | 'violet' | 'blue' | 'green' | 'yellow' | 'pink'
export interface CalEvent {
  id: string
  title: string
  sub: string
  /** yyyy-mm-dd */
  date: string
  /** minutes from midnight */
  start: number
  end: number
  color: EventColor
  calendar: 'Customers' | 'Internal' | 'Personal'
  people: string[]
  video?: string
}

export interface Task {
  id: string
  title: string
  due: 'Today' | 'Tomorrow' | 'This week' | 'Later'
  priority: 'High' | 'Medium' | 'Low'
  done: boolean
  assigneeId: string
  dealId?: string
  kind: ActivityKind
}

export interface SeqStep {
  id: string
  day: number
  kind: 'email' | 'call' | 'task'
  title: string
  body: string
  stats: [string, string][]
}
export interface Sequence {
  id: string
  name: string
  status: 'Active' | 'Paused' | 'Drafts' | 'Archived'
  ownerId: string
  enrolled: number
  open: number
  reply: number
  meetings: number
  steps: SeqStep[]
}

export interface QuoteLine {
  id: string
  product: string
  note: string
  qty: number
  price: number
  discount: number
}

export interface Ticket {
  id: string
  subject: string
  contactId: string
  status: 'Open' | 'Pending' | 'Solved'
  priority: 'Urgent' | 'High' | 'Normal'
  age: string
  assigneeId: string
  body: string
  replies: { byId: string; when: string; text: string }[]
}

export interface Invoice {
  id: string
  companyId: string
  amount: number
  issued: string
  due: string
  status: 'Paid' | 'Sent' | 'Overdue' | 'Draft'
}

export interface Notification {
  id: string
  icon: string
  title: string
  body: string
  when: string
  read: boolean
  link: string
}
