import { brand } from '@/brand'
import type { CalEvent, SeqStep, Sequence } from './types'

const m = (h: number, min = 0) => h * 60 + min
export const seedEvents: CalEvent[] = [
  { id: 'e1', title: 'Pipeline review', sub: 'Team · Room 2', date: '2026-12-14', start: m(9), end: m(10), color: 'gray', calendar: 'Internal', people: [] },
  { id: 'e2', title: 'Northwind kickoff', sub: 'Amara Okafor', date: '2026-12-14', start: m(11), end: m(12, 30), color: 'violet', calendar: 'Customers', people: ['amara', 'me'], video: 'meet.mocrm.app/nw-kick' },
  { id: 'e3', title: 'Quartz demo', sub: 'Sofia Marino', date: '2026-12-14', start: m(14, 30), end: m(15, 30), color: 'blue', calendar: 'Customers', people: [], video: 'meet.mocrm.app/quartz' },
  { id: 'e4', title: 'Kitepay proposal', sub: 'Arjun Mehta', date: '2026-12-14', start: m(16), end: m(17, 15), color: 'blue', calendar: 'Customers', people: ['arjun'] },
  { id: 'e5', title: 'Standup', sub: '', date: '2026-12-15', start: m(8, 30), end: m(9, 15), color: 'gray', calendar: 'Internal', people: [] },
  { id: 'e6', title: 'Legal sync', sub: 'Northwind Co.', date: '2026-12-15', start: m(10), end: m(11), color: 'yellow', calendar: 'Customers', people: [] },
  { id: 'e7', title: 'Helix Bio pricing', sub: 'Daniel Reyes · 40 seats', date: '2026-12-15', start: m(13), end: m(15), color: 'green', calendar: 'Customers', people: ['daniel', 'me'], video: 'meet.mocrm.app/helix' },
  { id: 'e8', title: 'Forecast', sub: 'Q1 planning', date: '2026-12-15', start: m(16), end: m(17), color: 'gray', calendar: 'Personal', people: [] },
  { id: 'e9', title: 'Inbox zero', sub: '', date: '2026-12-15', start: m(17, 15), end: m(18), color: 'gray', calendar: 'Personal', people: [] },
  { id: 'e10', title: '1:1 with Marcus', sub: 'Weekly', date: '2026-12-16', start: m(9), end: m(10), color: 'pink', calendar: 'Internal', people: [] },
  { id: 'e11', title: 'Atlas contract', sub: 'Karim Haddad', date: '2026-12-16', start: m(11), end: m(12), color: 'yellow', calendar: 'Customers', people: [] },
  { id: 'e12', title: 'Lumen vendor review', sub: 'Elena Novak, Peter Lund', date: '2026-12-16', start: m(13, 30), end: m(15), color: 'blue', calendar: 'Customers', people: ['elena', 'peter'], video: 'meet.mocrm.app/lumen' },
  { id: 'e13', title: 'Sales retro', sub: 'Whole team', date: '2026-12-16', start: m(15, 30), end: m(17), color: 'gray', calendar: 'Internal', people: ['marcus', 'elena'] },
  { id: 'e14', title: 'Standup', sub: '', date: '2026-12-17', start: m(8, 30), end: m(9, 15), color: 'gray', calendar: 'Internal', people: [] },
  { id: 'e15', title: 'Orchard workshop', sub: 'Clara Weiss · Studio', date: '2026-12-17', start: m(10), end: m(12), color: 'violet', calendar: 'Customers', people: ['clara', 'me'] },
  { id: 'e16', title: 'Renewal call', sub: 'Leo Brandt', date: '2026-12-17', start: m(14), end: m(15), color: 'green', calendar: 'Customers', people: [] },
  { id: 'e17', title: 'Hiring: AE', sub: 'Interview', date: '2026-12-17', start: m(15, 30), end: m(16, 30), color: 'gray', calendar: 'Internal', people: [] },
  { id: 'e18', title: 'Prep Friday demo', sub: 'Notes', date: '2026-12-17', start: m(16, 45), end: m(17, 45), color: 'violet', calendar: 'Personal', people: [] },
  { id: 'e19', title: 'Kitepay intro', sub: 'Arjun Mehta', date: '2026-12-18', start: m(9, 30), end: m(10, 30), color: 'blue', calendar: 'Customers', people: [] },
  { id: 'e20', title: 'Team lunch', sub: 'Out of office', date: '2026-12-18', start: m(12), end: m(13), color: 'pink', calendar: 'Personal', people: [] },
  { id: 'e21', title: 'Week review', sub: 'Pipeline + forecast', date: '2026-12-18', start: m(14), end: m(15, 30), color: 'gray', calendar: 'Internal', people: [] },
  { id: 'e22', title: 'Demo day', sub: 'Product team', date: '2026-12-18', start: m(16), end: m(17, 15), color: 'pink', calendar: 'Internal', people: ['noah', 'me'] },
  { id: 'e23', title: 'Rollout kickoff', sub: 'Atlas Freight', date: '2026-12-22', start: m(10), end: m(10, 45), color: 'violet', calendar: 'Customers', people: ['amara', 'me'], video: 'meet.mocrm.app/atlas' },
]

const renewalSteps: SeqStep[] = [
  { id: 's1', day: 1, kind: 'email', title: 'Email · Renewal check-in', body: 'Hi {first_name}, your plan renews on {renewal_date}. Want to look at what changed this year?', stats: [['248', 'Sent'], ['71%', 'Opened'], ['9%', 'Replied']] },
  { id: 's2', day: 3, kind: 'call', title: 'Call · Review usage', body: 'Talk track: wins this year, seats added, open support tickets.', stats: [['34', 'Due'], ['188', 'Done'], ['42%', 'Connected']] },
  { id: 's3', day: 5, kind: 'email', title: 'Email · Value recap', body: 'Attach the usage report and ROI one-pager.', stats: [['206', 'Sent'], ['64%', 'Opened'], ['6%', 'Replied']] },
  { id: 's4', day: 8, kind: 'task', title: 'Task · Prepare proposal', body: 'Draft renewal quote with multi-year option.', stats: [['21', 'Open'], ['162', 'Done'], ['3', 'Overdue']] },
  { id: 's5', day: 11, kind: 'email', title: 'Email · Proposal', body: 'Proposal link with e-sign, expires in 14 days.', stats: [['141', 'Sent'], ['58%', 'Opened'], ['4%', 'Replied']] },
  { id: 's6', day: 14, kind: 'call', title: 'Call · Close the loop', body: 'Confirm decision date and signer.', stats: [['12', 'Due'], ['96', 'Done'], ['31', 'Meetings']] },
]
const steps = (n: number, enrolled: number): SeqStep[] =>
  Array.from({ length: n }, (_, i) => {
    const kind = (['email', 'call', 'email', 'task'] as const)[i % 4]
    const left = Math.round(enrolled * (1 - i * 0.13))
    const name = { email: ['Email · Intro', 'Email · Follow-up', 'Email · Case study', 'Email · Last note'][Math.floor(i / 2) % 4], call: 'Call · Quick check', task: 'Task · Research account' }[kind]
    return {
      id: `s${i + 1}`, day: 1 + i * 3, kind, title: name,
      body: { email: 'Hi {first_name}, a short note with one clear ask.', call: 'Two questions, then book the next step.', task: 'Find the buyer, one trigger event and a mutual contact.' }[kind],
      stats: kind === 'email' ? [[String(left), 'Sent'], [`${62 - i * 4}%`, 'Opened'], [`${12 - i}%`, 'Replied']] : [[String(Math.round(left / 9)), kind === 'call' ? 'Due' : 'Open'], [String(Math.round(left * 0.7)), 'Done'], [kind === 'call' ? '38%' : '2', kind === 'call' ? 'Connected' : 'Overdue']],
    }
  })
export const seedSequences: Sequence[] = [
  { id: 'renewal', name: 'Enterprise renewal', status: 'Active', ownerId: 'elena', enrolled: 248, open: 62, reply: 18, meetings: 31, steps: renewalSteps },
  { id: 'inbound', name: 'Inbound demo follow-up', status: 'Active', ownerId: 'marcus', enrolled: 412, open: 68, reply: 27, meetings: 54, steps: steps(4, 412) },
  { id: 'trial', name: 'Trial to paid', status: 'Active', ownerId: 'noah', enrolled: 186, open: 55, reply: 14, meetings: 19, steps: steps(5, 186) },
  { id: 'closed-lost', name: 'Re-engage closed lost', status: 'Active', ownerId: 'peter', enrolled: 96, open: 41, reply: 9, meetings: 6, steps: steps(4, 96) },
  { id: 'event', name: 'Event attendees · Dec', status: 'Active', ownerId: 'clara', enrolled: 138, open: 59, reply: 22, meetings: 17, steps: steps(3, 138) },
  { id: 'partner', name: 'Partner referrals', status: 'Active', ownerId: 'daniel', enrolled: 54, open: 74, reply: 31, meetings: 14, steps: steps(3, 54) },
  { id: 'cold', name: 'Cold outbound · Retail', status: 'Active', ownerId: 'arjun', enrolled: 520, open: 38, reply: 6, meetings: 11, steps: steps(7, 520) },
  { id: 'webinar', name: 'Webinar no-shows', status: 'Paused', ownerId: 'noah', enrolled: 77, open: 44, reply: 8, meetings: 4, steps: steps(3, 77) },
  { id: 'health', name: 'Healthcare outreach', status: 'Drafts', ownerId: 'daniel', enrolled: 0, open: 0, reply: 0, meetings: 0, steps: steps(4, 0) },
  { id: 'bf', name: 'Black Friday promo', status: 'Archived', ownerId: 'marcus', enrolled: 640, open: 49, reply: 11, meetings: 22, steps: steps(3, 640) },
]
export const enrolledPeople: { id: string; company: string; status: string; tone: 'green' | 'violet' | 'gray' | 'red' | 'yellow' }[] = [
  { id: 'amara', company: 'Northwind Co.', status: 'Step 4 of 6', tone: 'green' },
  { id: 'daniel', company: 'Lumen Health', status: 'Replied', tone: 'violet' },
  { id: 'clara', company: 'Atlas Freight', status: 'Step 2 of 6', tone: 'gray' },
  { id: 'karim', company: 'Orbit Telecom', status: 'Meeting booked', tone: 'green' },
  { id: 'sofia', company: 'Halo Retail', status: 'Step 5 of 6', tone: 'gray' },
  { id: 'peter', company: 'Bluepeak Labs', status: 'Bounced', tone: 'red' },
  { id: 'elena', company: 'Nimbus Air', status: 'Step 1 of 6', tone: 'gray' },
  { id: 'arjun', company: 'Kitepay', status: 'Step 3 of 6', tone: 'gray' },
  { id: 'diego', company: 'Verdant Foods', status: 'Replied', tone: 'violet' },
  { id: 'noah', company: 'Mosaic Media', status: 'Step 2 of 6', tone: 'gray' },
  { id: 'marcus', company: 'Orchard Studio', status: 'Unsubscribed', tone: 'yellow' },
]

export interface Meeting {
  id: string
  title: string
  when: string
  mins: number
  people: string[]
  sentiment: number
  company: string
}
export const meetings: Meeting[] = [
  { id: 'atlas-renewal', title: 'Atlas Freight · Renewal pricing', when: 'Today 10:00', mins: 42, people: ['leo', 'karim', 'clara'], sentiment: 78, company: 'Atlas Freight' },
  { id: 'northwind-security', title: 'Northwind · Security review', when: 'Dec 15 11:00', mins: 54, people: ['amara', 'marcus'], sentiment: 71, company: 'Northwind Co.' },
  { id: 'helix-pricing', title: 'Helix Bio · Pricing', when: 'Dec 15 13:00', mins: 38, people: ['daniel', 'me'], sentiment: 84, company: 'Helix Bio' },
  { id: 'quartz-demo', title: 'Quartz HQ · Product demo', when: 'Dec 14 14:30', mins: 47, people: ['sofia', 'noah'], sentiment: 62, company: 'Quartz HQ' },
]
/** t is seconds into the recording */
export const transcript: { id: string; who: string; t: number; text: string; highlight?: boolean }[] = [
  { id: 'l1', who: 'karim', t: 1022, text: 'If we move to 120 seats, we need SSO and SCIM included. Our security team will not sign without it.' },
  { id: 'l2', who: 'leo', t: 1040, text: 'Totally fair. SSO is in Enterprise already, and I can add SCIM at no cost if we sign a two-year term.', highlight: true },
  { id: 'l3', who: 'karim', t: 1062, text: 'A two-year option works if the price per seat stays under 720. Can you send that by Friday?' },
  { id: 'l4', who: 'leo', t: 1080, text: 'Absolutely. I will send a proposal with both one-year and two-year pricing, plus the SCIM add-on spelled out.' },
  { id: 'l5', who: 'clara', t: 1111, text: 'And we can schedule the security review with your team next week, our CISO can join.' },
  { id: 'l6', who: 'karim', t: 1130, text: 'Perfect. Please include the SOC 2 report as well so procurement can start in parallel.' },
  { id: 'l7', who: 'leo', t: 1158, text: 'Will do. I will send both documents in the same email so nothing gets lost.' },
  { id: 'l8', who: 'clara', t: 1183, text: `One more thing: Hubline came up on your side. Is reporting still the main gap for ${brand.name}?` },
  { id: 'l9', who: 'karim', t: 1204, text: 'Reporting was the question, but the December release covers what we need.' },
]
