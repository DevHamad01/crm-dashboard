import { motion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { brand } from '@/brand'
import { cx } from '@/lib/format'
import { useCrm } from '@/store'
import { CommandPalette } from './command-palette'
import { NewDealModal } from './new-deal'
import { Avatar, Button, Icon, IconButton, Logo, MenuItem, Popover, Tabs, useClosePopover, type IconName } from './ui'

const nav: { to: string; icon: IconName; label: string; match: string[] }[] = [
  { to: '/', icon: 'home', label: 'Dashboard', match: ['/'] },
  { to: '/contacts', icon: 'contacts', label: 'Contacts', match: ['/contacts'] },
  { to: '/pipeline', icon: 'pipeline', label: 'Pipeline', match: ['/pipeline', '/deals', '/forecast', '/quotes'] },
  { to: '/companies', icon: 'companies', label: 'Companies', match: ['/companies'] },
  { to: '/inbox', icon: 'inbox', label: 'Inbox', match: ['/inbox'] },
  { to: '/calendar', icon: 'calendar', label: 'Calendar', match: ['/calendar'] },
  { to: '/tasks', icon: 'tasks', label: 'Tasks', match: ['/tasks'] },
  { to: '/reports', icon: 'reports', label: 'Reports', match: ['/reports'] },
  { to: '/tickets', icon: 'tickets', label: 'Tickets', match: ['/tickets'] },
  { to: '/sequences', icon: 'megaphone', label: 'Sequences', match: ['/sequences'] },
  { to: '/invoices', icon: 'wallet', label: 'Invoices', match: ['/invoices'] },
  { to: '/meetings', icon: 'video', label: 'Meetings', match: ['/meetings'] },
]

function NavLinks({ mobile }: { mobile?: boolean }) {
  const { pathname } = useLocation()
  return nav.map((n) => {
    const active = n.match.some((m) => (m === '/' ? pathname === '/' : pathname.startsWith(m)))
    return (
      <Link key={n.to} to={n.to} aria-label={n.label} aria-current={active ? 'page' : undefined} className={cx('group relative grid size-44 shrink-0 place-items-center rounded-full transition-colors', active ? 'text-ink' : 'text-ink/75 hover:text-ink')}>
        {active && <motion.span layoutId={mobile ? 'nav-m' : 'nav'} transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }} className="absolute inset-0 rounded-full bg-white shadow-[0_.15rem_.7rem_rgb(70_80_140/.16)]" />}
        <Icon name={n.icon} size={20} className="relative" />
        {!mobile && <span className="pointer-events-none absolute left-52 z-40 rounded-8 bg-ink px-8 py-4 text-11 font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{n.label}</span>}
      </Link>
    )
  })
}

export function Shell() {
  const { signedIn, setCmdk, openNewDeal } = useCrm()
  const { pathname } = useLocation()
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdk(!useCrm.getState().cmdk)
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [setCmdk])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  if (!signedIn) return <Navigate to="/login" replace state={{ from: pathname }} />
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-90 lg:block">
        <Link to="/" aria-label={brand.name} className="absolute top-26 left-26"><Logo /></Link>
        <IconButton icon="plus" label="New deal" size={44} iconSize={20} className="absolute! top-87 left-23" onClick={() => openNewDeal()} />
        <nav aria-label="Main" className="glass absolute top-[calc(50%-19rem)] left-15 flex flex-col gap-4 rounded-full! p-7"><NavLinks /></nav>
        <div className="glass absolute bottom-15 left-15 flex w-60 flex-col items-center gap-3 rounded-full! p-7">
          <Link to="/settings" aria-label="Settings" className={cx('grid size-44 place-items-center rounded-full', pathname === '/settings' ? 'bg-white' : 'hover:bg-white/50')}><Icon name="settings" size={20} /></Link>
          <Link to="/settings" aria-label="Profile" className="mb-6"><Avatar id="me" size={32} /></Link>
        </div>
      </aside>
      <main className="flex min-h-screen flex-col px-16 pt-16 pb-92 lg:h-screen lg:min-h-[56.25rem] lg:pt-22 lg:pr-24 lg:pb-50 lg:pl-102">
        <motion.div key={pathname.split('/')[1]} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }} transition={{ duration: 0.28 }} className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </motion.div>
      </main>
      <nav aria-label="Main" className="popover scroll-none fixed inset-x-12 bottom-12 z-30 flex gap-2 overflow-x-auto rounded-full! p-6 lg:hidden"><NavLinks mobile /></nav>
      <CommandPalette />
      <NewDealModal />
    </div>
  )
}

function Notifications() {
  const { notifications, set } = useCrm()
  const navigate = useNavigate()
  const close = useClosePopover()
  return (
    <div>
      <div className="flex items-center justify-between px-10 pt-6 pb-8">
        <span className="text-14 font-semibold">Notifications</span>
        <button type="button" className="text-12 text-mute hover:text-ink" onClick={() => set({ notifications: notifications.map((n) => ({ ...n, read: true })) })}>Mark all read</button>
      </div>
      {notifications.map((n) => (
        <button key={n.id} type="button" className="flex w-full items-start gap-10 rounded-12 p-10 text-left hover:bg-ink/5" onClick={() => { set({ notifications: notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)) }); close(); navigate(n.link) }}>
          <span className="grid size-30 shrink-0 place-items-center rounded-full bg-ink/5"><Icon name={n.icon as IconName} size={15} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-13 font-medium">{n.title}</span>
            <span className="block text-12 text-mute">{n.body} · {n.when}</span>
          </span>
          {!n.read && <span className="mt-6 size-6 rounded-full bg-ink" />}
        </button>
      ))}
    </div>
  )
}

/** Page frame: title row, tab/action row, and a content area that fills the rest. */
export function Page<T extends string>({ title, sub, tabs, tab, onTab, left, actions, children }: { title: string; sub?: ReactNode; tabs?: readonly T[]; tab?: T; onTab?: (t: T) => void; left?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const { setCmdk, notifications, set } = useCrm()
  const navigate = useNavigate()
  const unread = notifications.some((n) => !n.read)
  useEffect(() => {
    document.title = `${title} · ${brand.name}`
  }, [title])
  return (
    <>
      <header className="flex h-38 shrink-0 items-center justify-between gap-12">
        <div className="flex min-w-0 items-baseline gap-12">
          <h1 className="truncate text-20 font-semibold tracking-[-.03em] lg:text-24">{title}</h1>
          {sub && <p className="hidden truncate text-13 text-mute md:block">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-10">
          <button type="button" onClick={() => setCmdk(true)} aria-label="Search" className="pill flex h-38 items-center gap-10 px-11 text-13 text-faint transition hover:bg-white md:w-278 md:px-13">
            <Icon name="search" size={17} className="text-body" />
            <span className="hidden flex-1 text-left md:block">Search contacts, deals...</span>
            <kbd className="hidden rounded-full bg-ink/6 px-7 py-2 font-sans text-11 text-body md:block">⌘K</kbd>
          </button>
          <Popover width={340} trigger={({ toggle }) => (
            <button type="button" aria-label="Notifications" onClick={toggle} className="pill relative grid size-38 place-items-center hover:bg-white">
              <Icon name="bell" size={17} />
              {unread && <span className="absolute top-9 right-10 size-6 rounded-full border border-white bg-ink" />}
            </button>
          )}><Notifications /></Popover>
          <Popover width={210} trigger={({ toggle }) => (
            <button type="button" onClick={toggle} aria-label="Account" className="pill flex h-38 items-center gap-8 p-6 text-13 font-semibold hover:bg-white md:pr-12 md:pl-7">
              <Avatar id="me" size={24} />
              <span className="hidden md:block">{brand.user}</span>
              <Icon name="down" size={13} className="hidden md:block" />
            </button>
          )}>
            <div className="px-10 py-8 text-12 text-mute"><b className="block text-13 font-semibold text-ink">{brand.user}</b>{brand.email}</div>
            <MenuItem icon="settings" onClick={() => navigate('/settings')}>Settings</MenuItem>
            <MenuItem icon="logout" onClick={() => { set({ signedIn: false }); navigate('/login') }}>Sign out</MenuItem>
          </Popover>
        </div>
      </header>
      {(tabs || left || actions) && (
        <div className="mt-18 flex min-h-36 shrink-0 flex-wrap items-center justify-between gap-x-16 gap-y-10">
          <div className="flex min-w-0 flex-wrap items-center gap-10">
            {tabs && <Tabs items={tabs} value={tab!} onChange={onTab!} />}
            {left}
          </div>
          <div className="flex flex-wrap items-center gap-10">{actions}</div>
        </div>
      )}
      <div className={cx('min-h-0 flex-1', tabs || left || actions ? 'mt-16' : 'mt-18')}>{children}</div>
    </>
  )
}
export const NewDealButton = () => {
  const open = useCrm((s) => s.openNewDeal)
  return <Button dark icon="plus" onClick={() => open()}>New deal</Button>
}
