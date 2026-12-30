import { AnimatePresence, motion } from 'motion/react'
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Tone } from '@/data/types'
import { cx } from '@/lib/format'
import { personName, useCrm } from '@/store'
import icons from './icons.data.json'

export type IconName = keyof typeof icons
export function Icon({ name, size = 16, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cx('shrink-0', className)}
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, ...style }}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  )
}

export function Logo({ size = 38 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center text-white" style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, borderRadius: `${size / 52}rem`, background: 'linear-gradient(180deg,#23242b,#08090c 50%)', boxShadow: 'inset 0 1px 0 rgb(255 255 255/.2), 0 .35rem .8rem -.15rem rgb(15 16 30/.4)' }}>
      <svg viewBox="0 0 40 40" className="size-full" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
        <path d="M11.500 27.500V18.500a4.250 4.250 0 0 1 8.500 0v9m0-9a4.250 4.250 0 0 1 8.500 0v9" />
      </svg>
    </span>
  )
}

export function Avatar({ id, size = 28, ring, className }: { id: string; size?: number; ring?: boolean; className?: string }) {
  const contact = useCrm((s) => s.contacts.find((c) => c.id === id))
  const src = contact ? contact.avatar : `/avatars/${id}.jpg`
  const name = personName(id)
  const dim = { width: `${size / 16}rem`, height: `${size / 16}rem` }
  const cls = cx('shrink-0 rounded-full object-cover', ring && 'ring-2 ring-white', className)
  return src ? (
    <img src={src} alt={name} title={name} className={cls} style={dim} draggable={false} />
  ) : (
    <span title={name} className={cx(cls, 'grid place-items-center bg-white font-semibold')} style={{ ...dim, fontSize: `${size / 42}rem` }}>
      {name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
    </span>
  )
}
export function AvatarStack({ ids, size = 24, overlap = 7 }: { ids: string[]; size?: number; overlap?: number }) {
  return (
    <span className="flex">
      {ids.map((id, i) => (
        <span key={id} style={{ marginLeft: i ? `-${overlap / 16}rem` : 0 }}><Avatar id={id} size={size} ring={size > 20} /></span>
      ))}
    </span>
  )
}

const tones: Record<Tone, string> = {
  green: 'bg-ok-bg text-ok',
  red: 'bg-[#fdd9d9] text-[#bb2222]',
  pink: 'bg-bad-bg text-bad',
  yellow: 'bg-warn-bg text-warn',
  blue: 'bg-info-bg text-info',
  violet: 'bg-vio-bg text-vio',
  gray: 'bg-white/65 text-body',
  dark: 'bg-ink text-white',
}
export function Badge({ tone = 'gray', dot, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex h-20 shrink-0 items-center gap-5 rounded-full px-8 text-11 font-medium whitespace-nowrap', tones[tone], className)}>
      {dot && <span className="size-5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { icon?: IconName; dark?: boolean; size?: 'sm' | 'md'; caret?: boolean }
export function Button({ icon, dark, size = 'md', caret, children, className, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-6 font-medium whitespace-nowrap transition duration-150 active:scale-[.97] disabled:opacity-45',
        size === 'md' ? cx('h-36 text-13', dark ? 'px-14' : 'px-12') : 'h-30 px-12 text-12',
        dark ? 'pill-dark hover:brightness-125' : 'pill hover:bg-white',
        className,
      )}
    >
      {icon && <Icon name={icon} size={size === 'md' ? 15 : 14} />}
      {children}
      {caret && <Icon name="down" size={12} className="opacity-55" />}
    </button>
  )
}
export function IconButton({ icon, label, size = 34, iconSize = 16, dark, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; size?: number; iconSize?: number; dark?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx('grid shrink-0 place-items-center transition active:scale-95 disabled:opacity-45', dark ? 'pill-dark hover:brightness-125' : 'pill hover:bg-white', className)}
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
    >
      <Icon name={icon} size={iconSize} />
    </button>
  )
}

/** Segmented control with a sliding active pill. */
export function Tabs<T extends string>({ items, value, onChange, size = 'md', className }: { items: readonly T[]; value: T; onChange: (v: T) => void; size?: 'sm' | 'md'; className?: string }) {
  const id = useId()
  return (
    <div role="tablist" className={cx('pill scroll-none flex max-w-full shrink-0 overflow-x-auto', size === 'md' ? 'h-36 p-1' : 'h-30 p-1', className)}>
      {items.map((it) => (
        <button
          key={it}
          type="button"
          role="tab"
          aria-selected={it === value}
          onClick={() => onChange(it)}
          className={cx('relative shrink-0 rounded-full px-14 font-medium whitespace-nowrap transition-colors', size === 'md' ? 'text-13' : 'text-12', it === value ? 'text-ink' : 'text-body/85 hover:text-ink')}
        >
          {it === value && <motion.span layoutId={id} transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }} className="absolute inset-0 rounded-full bg-white shadow-[0_.1rem_.5rem_rgb(70_80_140/.14)]" />}
          <span className="relative">{it}</span>
        </button>
      ))}
    </div>
  )
}

const CloseCtx = createContext<() => void>(() => {})
export const useClosePopover = () => useContext(CloseCtx)

/** Anchored popover rendered in a portal, so glass cards never clip it. */
export function Popover({ trigger, children, align = 'end', width = 200, className }: { trigger: (p: { open: boolean; toggle: () => void }) => ReactNode; children: ReactNode; align?: 'start' | 'end'; width?: number; className?: string }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<CSSProperties>({})
  useLayoutEffect(() => {
    if (!open || !anchor.current) return
    const r = anchor.current.getBoundingClientRect()
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const w = Math.min((width / 16) * rem, innerWidth - 16)
    const left = Math.max(8, Math.min(align === 'end' ? r.right - w : r.left, innerWidth - w - 8))
    const h = panel.current?.offsetHeight ?? 0
    const below = r.bottom + 6
    setPos({ width: w, left, top: below + h > innerHeight - 8 && r.top - h - 6 > 8 ? r.top - h - 6 : below })
  }, [open, align, width])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !anchor.current?.contains(t)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const close = () => setOpen(false)
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', key)
      removeEventListener('resize', close)
    }
  }, [open])
  return (
    <span ref={anchor} className="inline-flex">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div ref={panel} initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.13 }} className={cx('popover fixed z-60 p-5', className)} style={pos}>
              <CloseCtx.Provider value={() => setOpen(false)}>{children}</CloseCtx.Provider>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </span>
  )
}
export function MenuItem({ icon, active, danger, onClick, children }: { icon?: IconName; active?: boolean; danger?: boolean; onClick: () => void; children: ReactNode }) {
  const close = useClosePopover()
  return (
    <button type="button" onClick={() => { close(); onClick() }} className={cx('flex w-full items-center gap-8 rounded-10 px-10 py-7 text-left text-13 transition-colors hover:bg-ink/5', danger ? 'text-bad' : 'text-ink', active && 'font-medium')}>
      {icon && <Icon name={icon} size={15} className="opacity-70" />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {active && <Icon name="check" size={14} />}
    </button>
  )
}
export function Select<T extends string>({ value, options, onChange, icon, label, size, align, width }: { value: T; options: readonly T[]; onChange: (v: T) => void; icon?: IconName; label?: string; size?: 'sm' | 'md'; align?: 'start' | 'end'; width?: number }) {
  return (
    <Popover align={align} width={width ?? 180} trigger={({ toggle, open }) => <Button icon={icon} caret size={size} onClick={toggle} aria-haspopup="menu" aria-expanded={open}>{label ?? value}</Button>}>
      {options.map((o) => <MenuItem key={o} active={o === value} onClick={() => onChange(o)}>{o}</MenuItem>)}
    </Popover>
  )
}

export function Modal({ open, onClose, title, sub, children, width = 460 }: { open: boolean; onClose: () => void; title: string; sub?: string; children: ReactNode; width?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const first = box.current?.querySelector<HTMLElement>('input,textarea,select') ?? box.current
    first?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
      if (e.key !== 'Tab' || !box.current) return
      const els = [...box.current.querySelectorAll<HTMLElement>('button,input,textarea,select,a[href]')].filter((x) => !x.hasAttribute('disabled'))
      if (!els.length) return
      const [a, z] = [els[0], els[els.length - 1]]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('keydown', key)
      prev?.focus()
    }
  }, [open])
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#e6ebfa]/55 p-16 backdrop-blur-[.45rem]" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={box} role="dialog" aria-modal aria-label={title} tabIndex={-1} initial={{ y: 14, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, opacity: 0 }} transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }} className="popover w-full rounded-24! p-24 outline-none" style={{ maxWidth: `${width / 16}rem` }}>
            <div className="mb-16 flex items-start justify-between gap-12">
              <div>
                <h2 className="text-18 font-semibold tracking-[-.02em]">{title}</h2>
                {sub && <p className="mt-2 text-13 text-mute">{sub}</p>}
              </div>
              <IconButton icon="close" label="Close" size={30} onClick={onClose} />
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-5 block text-12 font-medium text-body">{label}</span>
      {children}
    </label>
  )
}

export function Card({ className, children, style, ...rest }: { className?: string; children: ReactNode; style?: CSSProperties; 'aria-label'?: string }) {
  return <section className={cx('glass min-w-0', className)} style={style} {...rest}>{children}</section>
}
export function CardTitle({ children, sub, right }: { children: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-8">
      <h2 className="truncate text-14 font-semibold tracking-[-.015em]">{children}{sub && <span className="ml-8 text-12 font-normal text-mute">{sub}</span>}</h2>
      {right}
    </div>
  )
}
/** Small round icon holder used in the KPI cards. */
export function Disc({ icon, size = 30, className }: { icon: IconName; size?: number; className?: string }) {
  return (
    <span className={cx('grid shrink-0 place-items-center rounded-full bg-white/45 text-body', className)} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}>
      <Icon name={icon} size={size * 0.5} />
    </span>
  )
}
export function Monogram({ children, size = 32, dark }: { children: ReactNode; size?: number; dark?: boolean }) {
  return (
    <span className={cx('grid shrink-0 place-items-center rounded-10 text-12 font-semibold', dark ? 'bg-ink text-white' : 'bg-white/90 text-body shadow-[0_.1rem_.4rem_rgb(70_80_140/.1)]')} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}>
      {children}
    </span>
  )
}
export function Progress({ value, height = 4, color = '#0f1017', track = 'rgb(40 48 90 / .08)', className }: { value: number; height?: number; color?: string; track?: string; className?: string }) {
  return (
    <span className={cx('block overflow-hidden rounded-full', className)} style={{ height: `${height / 16}rem`, background: track }}>
      <motion.span className="block h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
    </span>
  )
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('flex h-22 w-38 shrink-0 items-center rounded-full p-2 transition-colors', on ? 'bg-ink' : 'bg-ink/15')}>
      <span className={cx('size-18 rounded-full bg-white shadow transition-transform', on && 'translate-x-16')} />
    </button>
  )
}
export function CheckBox({ on, onChange, label, size = 18 }: { on: boolean; onChange: () => void; label: string; size?: number }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} aria-label={label} onClick={onChange} className={cx('grid shrink-0 place-items-center rounded-6 transition', on ? 'bg-ink text-white' : 'border border-ink/20 bg-white/60 hover:bg-white')} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}>
      {on && <Icon name="check" size={size * 0.68} />}
    </button>
  )
}
export function SearchField({ value, onChange, placeholder, className, size = 'md' }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string; size?: 'sm' | 'md' }) {
  return (
    <label className={cx('pill flex items-center gap-8 px-14 focus-within:bg-white', size === 'md' ? 'h-36 text-13' : 'h-30 text-12', className)}>
      <Icon name="search" size={15} className="text-mute" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="w-full min-w-0 bg-transparent placeholder:text-faint" />
    </label>
  )
}
export function Empty({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <div className="grid h-full place-items-center p-32 text-center">
      <div>
        <Disc icon={icon} size={44} className="mx-auto" />
        <p className="mt-12 text-14 font-semibold">{title}</p>
        <p className="mt-2 text-13 text-mute">{body}</p>
      </div>
    </div>
  )
}
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return <span className={cx('inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent', className)} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }} />
}
export function Toasts() {
  const toasts = useCrm((s) => s.toasts)
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-70 flex flex-col items-center gap-8 px-16" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }} transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }} className="popover flex items-center gap-10 px-16 py-11">
            {t.busy ? <Spinner size={15} className="text-ink" /> : <span className="grid size-18 place-items-center rounded-full bg-ink text-white"><Icon name="check" size={13} /></span>}
            <span>
              <span className="block text-13 font-medium">{t.title}</span>
              {t.body && <span className="block text-12 text-mute">{t.body}</span>}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  )
}
