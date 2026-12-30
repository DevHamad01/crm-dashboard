import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { brand } from '@/brand'
import { Avatar, Badge, Icon, Logo, Progress, Spinner, Toasts, type IconName } from '@/components/ui'
import { cx } from '@/lib/format'
import { useCrm } from '@/store'

const bars = [0.32, 0.45, 0.41, 0.59, 0.53, 0.67, 0.62, 0.78, 0.86, 0.82, 1, 0.64]
type Mode = 'signin' | 'signup' | 'forgot'

function PillInput({ icon, right, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { icon: IconName; right?: React.ReactNode }) {
  return (
    <span className="pill flex h-46 items-center gap-10 px-15 transition focus-within:border-ink/35 focus-within:bg-white/90">
      <Icon name={icon} size={16} className="text-mute" />
      <input {...rest} className="min-w-0 flex-1 bg-transparent text-14 placeholder:text-faint" />
      {right}
    </span>
  )
}

export default function Login() {
  const { set, toast } = useCrm()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState(brand.email)
  const [password, setPassword] = useState('demo-login')
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(true)
  const [busy, setBusy] = useState(false)
  const enter = () => {
    setBusy(true)
    setTimeout(() => {
      set({ signedIn: true })
      navigate(from, { replace: true })
    }, 700)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (mode === 'forgot') {
      toast('Reset link sent', email)
      setMode('signin')
    } else enter()
  }
  const copy = { signin: ['Welcome back', 'Sign in to keep your pipeline moving.', 'Sign in'], signup: ['Start your free trial', '14 days, no card needed.', 'Create account'], forgot: ['Reset password', 'We will email you a reset link.', 'Send reset link'] }[mode]
  return (
    <div className="relative min-h-screen px-20 pt-96 pb-60 lg:p-0">
      <div className="absolute top-20 left-20 flex items-center gap-10 text-16 font-semibold tracking-[-.02em] lg:top-40 lg:left-47"><Logo size={40} />{brand.name}</div>
      <div className="mx-auto flex max-w-440 flex-col gap-24 lg:min-h-screen lg:max-w-1140 lg:translate-x-10 lg:flex-row lg:items-center lg:justify-between">
        <motion.form layout="position" onSubmit={submit} className="glass w-full rounded-28! p-35 lg:w-440 lg:shrink-0">
          <h1 className="text-28 leading-38 font-semibold tracking-[-.035em]" style={{ fontSize: '1.8rem' }}>{copy[0]}</h1>
          <p className="mt-2 text-14 text-mute">{copy[1]}</p>
          <label className="mt-16 block"><span className="mb-7 block text-12 text-body">Work email</span><PillInput icon="mail" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          {mode !== 'forgot' && (
            <label className="mt-18 block"><span className="mb-7 block text-12 text-body">Password</span><PillInput icon="lock" type={show ? 'text' : 'password'} required minLength={6} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} right={<button type="button" onClick={() => setShow(!show)} className="text-13 text-body">{show ? 'Hide' : 'Show'}</button>} /></label>
          )}
          {mode === 'signin' && (
            <div className="mt-20 flex items-center justify-between text-13">
              <button type="button" role="checkbox" aria-checked={keep} onClick={() => setKeep(!keep)} className="flex items-center gap-8 text-mute"><span className={cx('grid size-18 place-items-center rounded-6', keep ? 'bg-ink text-white' : 'border border-ink/25 bg-white/60')}>{keep && <Icon name="check" size={12} />}</span>Keep me signed in</button>
              <button type="button" className="font-medium" onClick={() => setMode('forgot')}>Forgot password?</button>
            </div>
          )}
          <button type="submit" disabled={busy} className="pill-dark mt-20 flex h-48 w-full items-center justify-center gap-10 text-14 font-medium transition hover:brightness-125">{copy[2]}{busy && <Spinner size={14} />}</button>
          <div className="my-18 flex items-center gap-12 text-12 text-faint"><span className="h-px flex-1 bg-ink/6" />or<span className="h-px flex-1 bg-ink/6" /></div>
          <button type="button" onClick={enter} disabled={busy} className="pill flex h-48 w-full items-center justify-center gap-8 text-14 font-medium hover:bg-white"><Icon name="shield" size={16} />Continue with SSO</button>
          <p className="mt-19 text-center text-13 text-mute">
            {mode === 'signin' ? <>New to {brand.name}? <button type="button" className="font-semibold text-ink" onClick={() => setMode('signup')}>Start a free trial</button></> : <button type="button" className="font-semibold text-ink" onClick={() => setMode('signin')}>Back to sign in</button>}
          </p>
        </motion.form>

        <div className="w-full lg:w-600" aria-hidden>
          <div className="glass p-22 pb-20">
            <div className="flex items-center justify-between text-14 font-semibold">This quarter<Badge className="bg-ink/8! text-[#3f6e5c]!">+14.2%</Badge></div>
            <p className="mt-14 flex items-baseline gap-10"><span className="text-42 leading-46 font-semibold tracking-[-.04em]">$412,800</span><span className="text-13 text-mute">won of $520K target</span></p>
            <div className="mt-24 flex h-112 items-end gap-8">{bars.map((b, i) => <motion.span key={i} initial={{ height: 0 }} animate={{ height: `${b * 100}%` }} transition={{ delay: i * 0.03, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} className="flex-1 rounded-8" style={{ background: i === 10 ? '#27282e' : 'rgb(45 30 60 / .13)' }} />)}</div>
          </div>
          <div className="mt-16 grid grid-cols-2 items-start gap-16">
            <div className="glass p-18">
              <div className="flex items-center gap-10"><Avatar id="amara" size={36} /><span><b className="block text-15 leading-18 font-semibold">Northwind Co.</b><span className="text-12 text-mute">Amara Okafor</span></span></div>
              <Badge tone="yellow" dot className="mt-10">Negotiating</Badge>
              <p className="mt-10 text-20 font-semibold tracking-[-.03em]">$48,000</p><Progress className="mt-8" height={5} value={55} />
            </div>
            <div className="glass mt-7 p-18">
              <p className="text-13 leading-21 font-medium">“We closed our biggest quarter after moving the team to {brand.name}. Everything is one click away.”</p>
              <div className="mt-10 flex items-center gap-10"><Avatar id="marcus" size={26} /><span className="text-12"><b className="block leading-14 font-semibold">Marcus Bell</b><span className="text-11 text-mute">Head of Sales</span></span></div>
            </div>
          </div>
        </div>
      </div>
      <p className="absolute bottom-20 left-20 text-12 text-mute lg:bottom-32 lg:left-47">© 2026 {brand.name} · Privacy · Terms</p>
      <Toasts />
    </div>
  )
}
