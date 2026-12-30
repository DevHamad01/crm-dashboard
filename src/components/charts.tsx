import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { cx, series } from '@/lib/format'

const ink = (a: number) => `rgb(18 18 30 / ${a})`
const grow = (i: number) => ({ initial: { scaleY: 0 }, animate: { scaleY: 1 }, transition: { duration: 0.5, delay: 0.02 * i, ease: [0.2, 0.8, 0.2, 1] as const }, style: { transformOrigin: 'bottom' } })

/** Rising mini bars, last one solid. */
export function MiniBars({ values, width = 92, height = 40, gap = 3, flat }: { values: number[]; width?: number; height?: number; gap?: number; flat?: boolean }) {
  return (
    <span className="flex items-end" style={{ width: `${width / 16}rem`, height: `${height / 16}rem`, gap: `${gap / 16}rem` }} aria-hidden>
      {values.map((v, i) => {
        const a = i === values.length - 1 ? 0.95 : flat ? 0.14 : 0.14 + (i / values.length) * 0.5
        const g = grow(i)
        return <motion.span key={i} {...g} className="flex-1 rounded-[.15rem]" style={{ ...g.style, height: `${v * 100}%`, background: ink(a) }} />
      })}
    </span>
  )
}

/** Hairline spikes with a pin on the last one. */
export function Spikes({ seed, n = 34, width = 92, height = 42, centered }: { seed: number; n?: number; width?: number; height?: number; centered?: boolean }) {
  const v = series(seed, n, 0.22, 0.95)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem`, height: `${height / 16}rem` }} aria-hidden>
      {v.map((h, i) => {
        const x = 2 + (i / (n - 1)) * (width - 6)
        const len = h * (height - 8) * (centered ? 0.8 : 0.5 + (0.5 * i) / n)
        const y2 = centered ? height / 2 + len / 2 : height
        return <line key={i} x1={x} x2={x} y1={y2 - len} y2={y2} stroke={ink(i === n - 1 ? 0.9 : 0.42)} strokeWidth={1.1} strokeLinecap="round" />
      })}
      <circle cx={width - 4} cy={centered ? height / 2 : 4} r={3} fill={ink(1)} />
      {!centered && <line x1={width - 4} x2={width - 4} y1={4} y2={height} stroke={ink(0.9)} strokeWidth={1.1} />}
    </svg>
  )
}

/** Rows of short dashes, a few of them solid. */
export function Dashes({ on, rows = 4, cols = 4, width = 88, height = 34 }: { on: string[]; rows?: number; cols?: number; width?: number; height?: number }) {
  const w = [14, 22, 10, 20]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem`, height: `${height / 16}rem` }} aria-hidden>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols)
        const c = i % cols
        const x = 2 + (c * width) / cols
        const y = 3 + (r * (height - 6)) / (rows - 1)
        const active = on.includes(`${r}-${c}`)
        return <line key={i} x1={x} x2={x + Math.min(w[(r + c) % 4], width / cols - 5)} y1={y} y2={y} stroke={ink(active ? 1 : 0.2)} strokeWidth={active ? 2.6 : 1.4} strokeLinecap="round" />
      })}
    </svg>
  )
}

/** Dot matrix with a few solid dots. */
export function DotMatrix({ seed, rows = 4, cols = 13, width = 98, height = 34, density = 0.3 }: { seed: number; rows?: number; cols?: number; width?: number; height?: number; density?: number }) {
  const v = series(seed, rows * cols, 0, 1)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem`, height: `${height / 16}rem` }} aria-hidden>
      {v.map((d, i) => {
        const on = d < density
        return <circle key={i} cx={4 + ((i % cols) * (width - 8)) / (cols - 1)} cy={4 + (Math.floor(i / cols) * (height - 8)) / (rows - 1)} r={on ? 3 : 1.1} fill={ink(on ? 1 : 0.22)} />
      })}
    </svg>
  )
}

export function DotLine({ seed, width = 92, height = 34 }: { seed: number; width?: number; height?: number }) {
  const v = series(seed, 13, 0.25, 0.75)
  const pts = v.map((d, i) => [4 + (i * (width - 14)) / 12, height - (d * 0.7 + (i / 12) * 0.25) * height])
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem`, height: `${height / 16}rem` }} aria-hidden>
      {pts.map(([x, y], i) => <g key={i}><line x1={x} x2={x} y1={y} y2={height} stroke={ink(0.12)} strokeWidth={1} /><circle cx={x} cy={y} r={2} fill={ink(0.55)} /></g>)}
      <circle cx={last[0]} cy={last[1]} r={8} fill={ink(0.14)} />
      <circle cx={last[0]} cy={last[1]} r={4.5} fill={ink(1)} />
    </svg>
  )
}

/** Revenue lollipops with a scrubber. */
export function Lollipops({ points }: { points: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...points.map((p) => p.value)) * 1.06
  const n = points.length
  const x = (i: number) => (i / (n - 1)) * 100
  const y = (v: number) => (1 - v / max) * 100
  const tag = (i: number, text: string, dark?: boolean, dy = -10) => (
    <span className={cx('pointer-events-none absolute rounded-full px-7 py-2 text-10 font-semibold whitespace-nowrap', dark ? 'bg-ink text-white' : 'bg-white/85')} style={{ left: `${x(i)}%`, top: `${y(points[i].value)}%`, transform: `translate(${dark ? '-112%' : '-50%'}, calc(${dark ? '-50%' : '-100%'} + ${dy / 16}rem))` }}>{text}</span>
  )
  const dip = 17
  return (
    <div className="relative h-full" onPointerLeave={() => setHover(null)} onPointerMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect()
      setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))))
    }}>
      {points.map((p, i) => (
        <span key={i} className="absolute bottom-0 w-px" style={{ left: `${x(i)}%`, height: `${100 - y(p.value)}%`, background: ink(hover === i ? 0.8 : 0.17) }}>
          <span className="absolute -top-1 left-1/2 size-3 -translate-x-1/2 rounded-full" style={{ background: ink(0.75) }} />
        </span>
      ))}
      <span className="absolute size-8 -translate-1/2 rounded-full bg-ink" style={{ left: '100%', top: `${y(points[n - 1].value)}%` }} />
      {hover === null ? <>{tag(dip, `$${points[dip].value}K dip`, false, -6)}{tag(n - 1, `$${points[n - 1].value}K now`, true, 0)}</> : tag(hover, `${points[hover].label} · $${points[hover].value}K`, false, -8)}
    </div>
  )
}

export interface Bar {
  label: string
  value: number
  /** second, lighter series (target) */
  ghost?: number
  pending?: boolean
}
/** Main column chart. Hovering a column moves the tooltip; one column stays highlighted. */
export function ColumnChart({ data, max, ticks, format, focus, tooltip, paired, barWidth = 24, light, showTip = true }: { data: Bar[]; max: number; ticks: number[]; format: (v: number) => string; focus: number; tooltip: (b: Bar, i: number) => ReactNode; paired?: boolean; barWidth?: number; light?: boolean; showTip?: boolean }) {
  const [hover, setHover] = useState<number | null>(null)
  const at = hover ?? focus
  const tip = data[at]
  const tipX = ((at + 0.5) / data.length) * 100
  // Paired bars are spread edge to edge, single bars sit in equal columns.
  const pair = (barWidth * 2) / 16 + 0.18
  const p = at / Math.max(1, data.length - 1)
  const tipLeft = paired ? `calc(${p * 100}% + ${(0.5 - p) * pair}rem)` : `${tipX}%`
  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1">
        <div className={cx('relative shrink-0', paired ? 'w-34' : 'w-46')}>
          {ticks.map((t) => <span key={t} className={cx('num absolute translate-y-1/2 text-11 text-mute', paired ? 'left-0' : 'right-10')} style={{ bottom: `${(t / max) * 100}%` }}>{format(t)}</span>)}
        </div>
        <div className={cx('relative flex min-w-0 flex-1', paired && 'justify-between')} onPointerLeave={() => setHover(null)}>
          {!paired && <span className="absolute inset-x-0 bottom-0 h-px bg-ink/10" />}
          {data.map((b, i) => {
            const solid = i === focus || i === hover
            const a = 0.16 + (i / data.length) * 0.42
            const g = grow(i)
            return (
              <button key={b.label} type="button" aria-label={`${b.label}: ${format(b.value)}`} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className={cx('relative flex h-full min-w-0 items-end justify-center rounded-8', !paired && 'flex-1', hover === i && 'bg-ink/[.035]')} style={paired ? { gap: '0.18rem', width: `${pair}rem` } : undefined}>
                {paired && <motion.span {...g} className="max-w-[45%] rounded-[.3rem]" style={{ ...g.style, width: `${barWidth / 16}rem`, height: `${((b.ghost ?? 0) / max) * 100}%`, background: ink(0.1) }} />}
                <motion.span {...g} className={cx('relative max-w-[78%]', paired ? 'rounded-[.3rem]' : 'rounded-t-[.38rem]', b.pending && !paired && 'border border-dashed border-ink/25')} style={{ ...g.style, width: `${barWidth / 16}rem`, height: `${(b.value / max) * 100}%`, background: b.pending ? ink(paired ? 0.2 : 0.05) : ink(solid ? 0.92 : a), transition: 'background .15s' }}>
                  {b.pending && !paired && <span className="absolute -top-16 left-1/2 -translate-x-1/2 text-9 font-medium text-mute">MTD</span>}
                </motion.span>
              </button>
            )
          })}
          {tip && showTip && (
            <motion.div className="pointer-events-none absolute z-10" initial={false} animate={{ left: tipLeft }} transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }} style={{ bottom: `${(tip.value / max) * 100}%` }}>
              {!light && <><span className="absolute bottom-4 left-0 h-14 w-px bg-ink/40" /><span className="absolute -bottom-1 left-0 size-9 -translate-x-1/2 rounded-full border-[.14rem] border-ink bg-white" /></>}
              <div className={cx('absolute bottom-18 w-max rounded-12 px-12 py-8', light ? 'bottom-8! px-11! py-7! leading-15 bg-white shadow-[0_.3rem_1.2rem_rgb(60_70_130/.2)]' : 'bg-[#0b0c10] text-white shadow-[0_.6rem_1.6rem_-.2rem_rgb(15_16_30/.5)]')} style={{ transform: `translateX(${light ? '-50%' : tipX > 50 ? '-88%' : tipX > 16 ? '-50%' : '-12%'})` }}>{tooltip(tip, at)}</div>
            </motion.div>
          )}
        </div>
      </div>
      <div className={cx('flex pt-9', paired ? 'justify-between pl-34' : 'pl-46')}>
        {data.map((b, i) => <span key={b.label} style={paired ? { width: `${pair}rem` } : undefined} className={cx('text-center text-11', !paired && 'flex-1', i === focus ? 'font-semibold text-ink' : 'text-mute')}>{b.label}</span>)}
      </div>
    </div>
  )
}

export function Legend({ items }: { items: [string, string][] }) {
  return (
    <span className="flex gap-12 text-12 text-mute">
      {items.map(([label, color]) => <span key={label} className="flex items-center gap-6"><span className="size-7 rounded-full" style={{ background: color }} />{label}</span>)}
    </span>
  )
}

/** Tick-mark gauge, 270 degrees. */
export function Gauge({ value }: { value: number }) {
  const n = 74
  const ang = (t: number) => ((135 + t * 270) * Math.PI) / 180
  const at = Math.round((value / 100) * (n - 1))
  return (
    <svg viewBox="8 5 146 122" className="absolute inset-0 size-full" role="img" aria-label={`Score ${value} of 100`}>
      {Array.from({ length: n }, (_, i) => {
        const a = ang(i / (n - 1))
        const major = i % 9 === 0
        const [r1, r2] = [major ? 54 : 57, 68]
        return <line key={i} x1={80 + r1 * Math.cos(a)} y1={76 + r1 * Math.sin(a)} x2={80 + r2 * Math.cos(a)} y2={76 + r2 * Math.sin(a)} stroke={ink(i <= at ? 0.72 : 0.3)} strokeWidth={1.3} />
      })}
      <motion.g initial={{ rotate: -120 }} animate={{ rotate: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformOrigin: '80px 76px', transformBox: 'view-box' }}>
        <line x1={80 + 42 * Math.cos(ang(value / 100))} y1={76 + 42 * Math.sin(ang(value / 100))} x2={80 + 72 * Math.cos(ang(value / 100))} y2={76 + 72 * Math.sin(ang(value / 100))} stroke={ink(1)} strokeWidth={2} />
        <circle cx={80 + 73 * Math.cos(ang(value / 100))} cy={76 + 73 * Math.sin(ang(value / 100))} r={4} fill={ink(1)} />
      </motion.g>
    </svg>
  )
}
