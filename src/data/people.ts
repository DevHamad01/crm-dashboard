import { brand } from '@/brand'
import type { Company, Person } from './types'

const p = (
  id: string, name: string, title: string, companyId: string, email: string, phone: string, location: string, tz: string,
  status: Person['status'], tags: string[], ltv: number, emails: number, health: number, lastContact: string, ownerId: string, role?: string,
): Person => ({ id, name, avatar: `/avatars/${id}.jpg`, title, companyId, email, phone, location, tz, status, tags, ltv, emails, health, lastContact, ownerId, role })

export const contacts: Person[] = [
  p('amara', 'Amara Okafor', 'IT Lead', 'atlas', 'amara@atlasfreight.io', '+44 20 7946 0321', 'London, United Kingdom', 'Europe/London', 'Customer', ['Enterprise', 'EMEA', 'Q1 renewal', 'SSO'], 86400, 148, 86, '2 days ago', 'elena', 'Champion'),
  p('peter', 'Peter Lund', 'CFO', 'northwind', 'peter@northwind.co', '+1 206 555 0142', 'Seattle, United States', 'America/Los_Angeles', 'Customer', ['Enterprise', 'Signer'], 142000, 64, 74, 'Yesterday', 'elena', 'Signer'),
  p('leo', 'Leo Brandt', 'Procurement', 'brandt', 'leo@brandt.co', '+49 30 5550 118', 'Berlin, Germany', 'Europe/Berlin', 'Customer', ['EMEA', 'Renewal'], 38600, 41, 68, '3 days ago', 'marcus', 'Reviewer'),
  p('daniel', 'Daniel Reyes', 'VP Operations', 'helix', 'daniel@helixbio.com', '+1 617 555 0190', 'Boston, United States', 'America/New_York', 'Customer', ['Enterprise', 'Upsell'], 64000, 92, 81, 'Today', 'clara', 'Champion'),
  p('sofia', 'Sofia Marino', 'Product Lead', 'quartz', 'sofia@quartzhq.com', '+39 02 5550 144', 'Milan, Italy', 'Europe/Rome', 'Prospect', ['EMEA', 'Trial'], 0, 22, 57, 'Yesterday', 'noah'),
  p('karim', 'Karim Haddad', 'Head of Legal', 'atlas', 'karim@atlasfreight.io', '+971 4 555 0117', 'Dubai, UAE', 'Asia/Dubai', 'Customer', ['Legal', 'MEA'], 29900, 37, 72, 'Yesterday', 'elena'),
  p('arjun', 'Arjun Mehta', 'CTO', 'kitepay', 'arjun@kitepay.in', '+91 22 5550 163', 'Mumbai, India', 'Asia/Kolkata', 'Lead', ['Fintech', 'Inbound'], 0, 18, 49, '4 days ago', 'marcus'),
  p('clara', 'Clara Weiss', 'Studio Director', 'orchard', 'clara@orchard.studio', '+43 1 5550 129', 'Vienna, Austria', 'Europe/Vienna', 'Prospect', ['Design', 'EMEA'], 12400, 33, 63, '5 days ago', 'noah'),
  p('diego', 'Diego Alvarez', 'Supply Chain Manager', 'verdant', 'diego@verdantfoods.com', '+34 91 555 0172', 'Madrid, Spain', 'Europe/Madrid', 'Lead', ['Event', 'Retail'], 0, 9, 41, 'Last week', 'peter'),
  p('grace', 'Grace Lindqvist', 'Clinical Ops Director', 'lumen', 'grace@lumenhealth.org', '+46 8 5550 134', 'Stockholm, Sweden', 'Europe/Stockholm', 'Prospect', ['Health', 'Hot'], 0, 27, 70, 'Today', 'daniel', 'Champion'),
  p('henrik', 'Henrik Sorensen', 'IT Director', 'halo', 'henrik@haloretail.com', '+45 33 555 018', 'Copenhagen, Denmark', 'Europe/Copenhagen', 'Prospect', ['Retail', 'POS'], 0, 15, 54, '6 days ago', 'peter'),
  p('mina', 'Mina Sato', 'Growth Lead', 'bluepeak', 'mina@bluepeaklabs.com', '+81 3 5550 0168', 'Tokyo, Japan', 'Asia/Tokyo', 'Customer', ['APAC', 'Upsell'], 46200, 58, 79, 'Yesterday', 'daniel'),
  p('tom', 'Tom Becker', 'Founder', 'pine', 'tom@pineandco.com', '+1 503 555 0126', 'Portland, United States', 'America/Los_Angeles', 'Customer', ['SMB', 'Starter'], 2100, 11, 66, 'Last week', 'mina'),
  p('ivy', 'Ivy Carter', 'Team Lead', 'solace', 'ivy@solace.app', '+1 415 555 0185', 'San Francisco, United States', 'America/Los_Angeles', 'Lead', ['SaaS', 'Inbound'], 0, 6, 45, 'Last week', 'noah'),
]

/** Account team. Some names appear both as reps and contacts in the demo data. */
export const team = [
  { id: 'me', name: brand.user, title: brand.role },
  { id: 'elena', name: 'Elena Novak', title: 'Account executive' },
  { id: 'marcus', name: 'Marcus Bell', title: 'Head of Sales' },
  { id: 'noah', name: 'Noah Ferreira', title: 'Account executive' },
  { id: 'peter', name: 'Peter Lund', title: 'Account executive' },
  { id: 'clara', name: 'Clara Weiss', title: 'Account executive' },
  { id: 'daniel', name: 'Daniel Reyes', title: 'Senior account executive' },
  { id: 'arjun', name: 'Arjun Mehta', title: 'Sales development' },
]

export const companies: Company[] = [
  { id: 'northwind', name: 'Northwind Co.', industry: 'Retail', city: 'Seattle', employees: 1200, status: 'Customer', ownerId: 'elena', arr: 142000, domain: 'northwind.co' },
  { id: 'atlas', name: 'Atlas Freight', industry: 'Logistics', city: 'London', employees: 850, status: 'Customer', ownerId: 'elena', arr: 86400, domain: 'atlasfreight.io' },
  { id: 'helix', name: 'Helix Bio', industry: 'Biotech', city: 'Boston', employees: 430, status: 'Customer', ownerId: 'clara', arr: 64000, domain: 'helixbio.com' },
  { id: 'lumen', name: 'Lumen Health', industry: 'Healthcare', city: 'Stockholm', employees: 2100, status: 'Prospect', ownerId: 'daniel', arr: 0, domain: 'lumenhealth.org' },
  { id: 'bluepeak', name: 'Bluepeak Labs', industry: 'Software', city: 'Tokyo', employees: 180, status: 'Customer', ownerId: 'daniel', arr: 46200, domain: 'bluepeaklabs.com' },
  { id: 'quartz', name: 'Quartz HQ', industry: 'Analytics', city: 'Milan', employees: 95, status: 'Prospect', ownerId: 'noah', arr: 0, domain: 'quartzhq.com' },
  { id: 'brandt', name: 'Brandt & Co.', industry: 'Agency', city: 'Berlin', employees: 60, status: 'Churn risk', ownerId: 'marcus', arr: 38600, domain: 'brandt.co' },
  { id: 'orchard', name: 'Orchard Studio', industry: 'Design', city: 'Vienna', employees: 24, status: 'Prospect', ownerId: 'noah', arr: 12400, domain: 'orchard.studio' },
  { id: 'kitepay', name: 'Kitepay', industry: 'Fintech', city: 'Mumbai', employees: 310, status: 'Prospect', ownerId: 'marcus', arr: 0, domain: 'kitepay.in' },
  { id: 'verdant', name: 'Verdant Foods', industry: 'Food', city: 'Madrid', employees: 720, status: 'Prospect', ownerId: 'peter', arr: 0, domain: 'verdantfoods.com' },
  { id: 'solace', name: 'Solace', industry: 'SaaS', city: 'San Francisco', employees: 40, status: 'Prospect', ownerId: 'noah', arr: 0, domain: 'solace.app' },
  { id: 'halo', name: 'Halo Retail', industry: 'Retail', city: 'Copenhagen', employees: 540, status: 'Prospect', ownerId: 'peter', arr: 0, domain: 'haloretail.com' },
  { id: 'pilot', name: 'Pilot', industry: 'Healthcare', city: 'Austin', employees: 35, status: 'Prospect', ownerId: 'daniel', arr: 0, domain: 'pilotclinics.com' },
  { id: 'pine', name: 'Pine & Co.', industry: 'Consulting', city: 'Portland', employees: 12, status: 'Customer', ownerId: 'daniel', arr: 2100, domain: 'pineandco.com' },
]
