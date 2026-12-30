import { MotionConfig } from 'motion/react'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/shell'
import { Toasts } from '@/components/ui'
import '@/index.css'
import Dashboard from '@/pages/dashboard'
import Login from '@/pages/login'

const Calendar = lazy(() => import('@/pages/calendar'))
const Forecast = lazy(() => import('@/pages/forecast'))
const Inbox = lazy(() => import('@/pages/inbox'))
const Invoices = lazy(() => import('@/pages/invoices'))
const Pipeline = lazy(() => import('@/pages/pipeline'))
const DealPage = lazy(() => import('@/pages/deal'))
const QuotePage = lazy(() => import('@/pages/quote'))
const Reports = lazy(() => import('@/pages/reports'))
const Sequences = lazy(() => import('@/pages/sequences'))
const Settings = lazy(() => import('@/pages/settings'))
const Tasks = lazy(() => import('@/pages/tasks'))
const Tickets = lazy(() => import('@/pages/tickets'))
const ContactsList = lazy(() => import('@/pages/contacts').then((m) => ({ default: m.ContactsList })))
const ContactPage = lazy(() => import('@/pages/contacts').then((m) => ({ default: m.ContactPage })))
const CompaniesList = lazy(() => import('@/pages/companies').then((m) => ({ default: m.CompaniesList })))
const CompanyPage = lazy(() => import('@/pages/companies').then((m) => ({ default: m.CompanyPage })))
const MeetingsList = lazy(() => import('@/pages/meetings').then((m) => ({ default: m.MeetingsList })))
const MeetingPage = lazy(() => import('@/pages/meetings').then((m) => ({ default: m.MeetingPage })))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div className="backdrop" />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<><Shell /><Toasts /></>}>
              <Route index element={<Dashboard />} />
              <Route path="contacts" element={<ContactsList />} />
              <Route path="contacts/:id" element={<ContactPage />} />
              <Route path="companies" element={<CompaniesList />} />
              <Route path="companies/:id" element={<CompanyPage />} />
              <Route path="pipeline" element={<Pipeline />} />
              <Route path="deals/:id" element={<DealPage />} />
              <Route path="quotes/:id" element={<QuotePage />} />
              <Route path="forecast" element={<Forecast />} />
              <Route path="inbox" element={<Inbox />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="reports" element={<Reports />} />
              <Route path="tickets" element={<Tickets />} />
              <Route path="sequences" element={<Sequences />} />
              <Route path="invoices" element={<Invoices />} />
              <Route path="meetings" element={<MeetingsList />} />
              <Route path="meetings/:id" element={<MeetingPage />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
