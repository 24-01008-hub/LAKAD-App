import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Chrome,
  Compass,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { AuthField, PasswordMeter } from '../components/AuthField'
import { BrandMark } from '../components/BrandMark'
import { Button, cn } from '../components/Button'
import { useAuthStore } from '../store/useAuthStore'

type Status = 'idle' | 'submitting' | 'success'

const FEATURES = [
  { icon: Route, title: 'Least-time routes', text: 'Fastest paths that respect walkway closures.' },
  { icon: MapPin, title: 'Step-free options', text: 'Avoid stairs with accessible routing.' },
  { icon: ShieldCheck, title: 'Step-by-step guidance', text: 'Follow every walkway from start to finish.' },
]

export function Login() {
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const signOut = useAuthStore((state) => state.signOut)
  const sessionUser = useAuthStore((state) => state.user)
  const rememberSession = useAuthStore((state) => state.remember)
  const [email, setEmail] = useState(sessionUser?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(rememberSession)
  const [status, setStatus] = useState<Status>('idle')
  const [notice, setNotice] = useState('')
  const submitTimer = useRef<number | undefined>(undefined)
  const spotlightX = useMotionValue(50)
  const spotlightY = useMotionValue(50)
  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${spotlightX}% ${spotlightY}%, rgba(229, 169, 58, 0.14), transparent 62%)`

  useEffect(() => () => window.clearTimeout(submitTimer.current), [])

  useEffect(() => {
    if (status !== 'success') return
    const timer = window.setTimeout(() => navigate('/explore'), 1250)
    return () => window.clearTimeout(timer)
  }, [status, navigate])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNotice('')
    if (!email.trim() || !password.trim()) {
      setNotice('Enter your email and password to continue.')
      return
    }
    setStatus('submitting')
    signIn(email.trim(), remember)
    submitTimer.current = window.setTimeout(() => setStatus('success'), 650)
  }

  const handleSpotlight = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    spotlightX.set(((event.clientX - rect.left) / rect.width) * 100)
    spotlightY.set(((event.clientY - rect.top) / rect.height) * 100)
  }

  return (
    <div className="page-container relative py-8 lg:py-12">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <motion.aside
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="spartan-dark greek-border on-dark relative hidden min-h-[640px] overflow-hidden rounded-[2rem] p-10 text-white lg:flex lg:flex-col lg:justify-between"
        >
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
          <motion.div
            animate={{ scale: [1, 1.14, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand/40 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.1, 0.94, 1.1], opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-gold/20 blur-3xl"
          />
          <motion.div
            className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full border border-gold/15"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_18px_4px_rgba(229,169,58,0.5)]" />
          </motion.div>
          <motion.div
            className="pointer-events-none absolute -bottom-40 -left-32 h-[440px] w-[440px] rounded-full border border-white/10"
            animate={{ rotate: -360 }}
            transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
          >
            <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/70" />
          </motion.div>

          <div className="relative z-10">
            <BrandMark variant="hero" size={68} interactive={false} className="shield-glow shadow-2xl shadow-brand/40" />
            <span className="eyebrow eyebrow-gold mt-8"><Sparkles className="h-3.5 w-3.5" /> Spartan campus companion</span>
            <h2 className="display-font mt-6 max-w-lg text-4xl font-extrabold leading-[1.15] tracking-[-0.03em]">
              Solve your way.<br />
              <span className="gold-text">Walk with purpose.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
              A campus pathfinder that compares walking times and reroutes around holidays, closed walkways, and non-accessible links.
            </p>
          </div>

          <div className="relative z-10 mt-10 space-y-3">
            {FEATURES.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + index * 0.1, duration: 0.5 }}
                whileHover={{ x: 8, scale: 1.02 }}
                className="shield-card flex items-center gap-4 rounded-2xl p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
                  <feature.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold">{feature.title}</p>
                  <p className="text-xs text-white/50">{feature.text}</p>
                </div>
                <ArrowUpRight className="ml-auto h-4 w-4 text-gold/50" />
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="shield-card relative z-10 mt-8 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold/70">
              <span>Main gate</span>
              <span>Destination</span>
            </div>
            <svg viewBox="0 0 320 64" className="mt-3 h-16 w-full" aria-hidden="true">
              <path d="M12 48 C90 48 70 14 160 16 S240 50 308 20" fill="none" stroke="rgba(229,169,58,0.18)" strokeWidth="7" strokeLinecap="round" />
              <motion.path
                d="M12 48 C90 48 70 14 160 16 S240 50 308 20"
                fill="none"
                stroke="#e5a93a"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="10 12"
                initial={{ pathLength: 0.4, pathOffset: 0 }}
                animate={{ pathLength: 0.4, pathOffset: [0, -1] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              />
              <motion.circle cx="12" cy="48" r="6" fill="#e5a93a" animate={{ r: [5, 8, 5] }} transition={{ duration: 1.8, repeat: Infinity }} />
              <motion.circle cx="308" cy="20" r="6" fill="#fff" animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
            </svg>
            <div className="mt-2 flex items-center gap-2 text-xs text-white/45">
              <Zap className="h-3.5 w-3.5 text-gold" /> Live least-time path preview
            </div>
          </motion.div>
        </motion.aside>

        <motion.section
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          onMouseMove={handleSpotlight}
          className="auth-panel relative flex flex-col justify-center overflow-hidden rounded-[2rem] p-6 sm:p-10"
        >
          <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[32px] border-brand/[0.04]" />

          <AnimatePresence>
            {status === 'success' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 text-center backdrop-blur-xl"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -50 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 15 }}
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 shadow-2xl shadow-emerald-500/40"
                >
                  <Check className="h-10 w-10 text-white" strokeWidth={3} />
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="display-font mt-6 text-2xl font-extrabold text-ink"
                >
                  You're in.
                </motion.p>
                <p className="mt-2 text-sm muted">Signed in as {sessionUser?.email ?? 'your account'}</p>
                <p className="mt-1 text-xs text-ink/40">Opening your pathfinder…</p>
                <div className="mt-5 h-1 w-40 overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="h-full rounded-full bg-brand"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.1, ease: 'easeInOut' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-10">
            <div className="lg:hidden">
              <div className="flex items-center gap-2.5">
                <BrandMark variant="nav" size={40} interactive={false} />
                <span className="display-font text-lg font-extrabold tracking-[-0.04em] text-ink">LAKAD<span className="text-gold">.</span></span>
              </div>
            </div>

            <span className="eyebrow mt-6 lg:mt-0"><Compass className="h-3.5 w-3.5" /> Welcome back</span>
            <h1 className="mt-5 page-title-sm text-ink">Sign in to LAKAD.</h1>
            <p className="mt-3 text-sm muted">Pick up where you left off and keep every route close.</p>
            <button
              type="button"
              onClick={() => {
                setEmail('demo.student@batstateu.edu.ph')
                setPassword('spartan2026')
                setNotice('Demo credentials filled. Sign in to continue.')
              }}
              className="soft-tag mt-5 transition hover:border-brand/30 hover:text-brand"
            >
              <Zap className="h-3.5 w-3.5" /> Use demo credentials
            </button>

            {sessionUser && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white">
                    {sessionUser.initials}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-emerald-900">Session saved</p>
                    <p className="text-[11px] text-emerald-700">{sessionUser.email}</p>
                  </div>
                </div>
                <button type="button" onClick={() => navigate('/explore')} className="btn-secondary px-3 py-2 text-xs">
                  Continue <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <AuthField
                id="login-email"
                label="Email address"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                required
                icon={<Mail className="h-4 w-4" />}
              />
              <div>
                <AuthField
                  id="login-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                  required
                  icon={<Lock className="h-4 w-4" />}
                  action={
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="auth-toggle flex h-9 w-9 items-center justify-center rounded-lg text-ink/35"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
                <PasswordMeter value={password} />
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={remember}
                  onClick={() => setRemember((value) => !value)}
                  className="group flex items-center gap-2.5 text-xs font-bold text-ink/55"
                >
                  <span className={cn('relative flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-300', remember ? 'bg-brand' : 'bg-ink/20')}>
                    <motion.span
                      className="h-4 w-4 rounded-full bg-white shadow-md"
                      animate={{ x: remember ? 16 : 0 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                    />
                  </span>
                  <span className="transition-colors group-hover:text-brand">Remember me</span>
                </button>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  onClick={() => setNotice('Password recovery is handled by your student portal.')}
                  className="text-xs font-bold text-brand hover:underline"
                >
                  Forgot password?
                </motion.button>
              </div>

              <Button type="submit" size="lg" loading={status === 'submitting'} className="w-full py-4 text-base">
                Sign in <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4 text-[11px] font-bold uppercase tracking-wider text-ink/30">
              <span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  signIn('demo.student@batstateu.edu.ph', remember, 'Demo Student')
                  navigate('/explore')
                }}
              >
                <Chrome className="h-4 w-4" /> Google
              </Button>
              <Button type="button" variant="secondary" onClick={() => { signOut(); setEmail(''); navigate('/explore') }}>
                <Fingerprint className="h-4 w-4" /> Continue as guest
              </Button>
            </div>

            <AnimatePresence mode="wait">
              {notice && (
                <motion.p
                  key={notice}
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-5 rounded-xl border border-gold/30 bg-gold/10 p-3 text-center text-xs font-semibold text-bronze"
                >
                  {notice}
                </motion.p>
              )}
            </AnimatePresence>

            <p className="mt-7 text-center text-sm muted">
              New to LAKAD?{' '}
              <motion.span className="inline-block">
                <Link to="/signup" className="link-underline font-bold text-brand">Create an account</Link>
              </motion.span>
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  )
}
