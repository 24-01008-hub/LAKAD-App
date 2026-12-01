import { useState, type FormEvent, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { AuthField, PasswordMeter } from '../components/AuthField'
import { Button, cn } from '../components/Button'
import { useAuthStore } from '../store/useAuthStore'

export function SignUp() {
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const spotlightX = useMotionValue(50)
  const spotlightY = useMotionValue(50)
  const spotlight = useMotionTemplate`radial-gradient(460px circle at ${spotlightX}% ${spotlightY}%, rgba(229, 169, 58, 0.14), transparent 62%)`

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    window.setTimeout(() => {
      signIn(email.trim(), true, name.trim())
      setSubmitting(false)
      setMessage(`Account created for ${email.trim()}. Opening your pathfinder…`)
      window.setTimeout(() => navigate('/explore'), 900)
    }, 650)
  }

  const handleSpotlight = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    spotlightX.set(((event.clientX - rect.left) / rect.width) * 100)
    spotlightY.set(((event.clientY - rect.top) / rect.height) * 100)
  }

  return (
    <div className="page-container relative py-8 lg:py-12">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
        <motion.section
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleSpotlight}
          className="auth-panel relative flex flex-col justify-center overflow-hidden rounded-[2rem] p-6 sm:p-10"
        >
          <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border-[32px] border-brand/[0.04]" />

          <div className="relative z-10">
            <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Join the community</span>
            <h1 className="mt-5 page-title-sm text-ink">Create your account.</h1>
            <p className="mt-3 text-sm muted">Save favorite spots and plan routes faster next time.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <AuthField
                id="signup-name"
                label="Full name"
                type="text"
                value={name}
                onChange={setName}
                autoComplete="name"
                required
                icon={<UserRound className="h-4 w-4" />}
              />
              <AuthField
                id="signup-email"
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
                  id="signup-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  required
                  minLength={8}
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

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/[0.07] bg-white/60 p-3 text-xs leading-relaxed muted transition hover:border-brand/25 hover:bg-white">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 accent-[#9b1c1c]"
                />
                I agree to use LAKAD responsibly for campus navigation.
              </label>

              <Button type="submit" size="lg" loading={submitting} disabled={!agreed} className="w-full py-4 text-base">
                Create account <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {message && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" /> {message}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/explore')}
                  className="ml-auto text-emerald-700"
                >
                  Start <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </motion.div>
            )}

            <p className="mt-7 text-center text-sm muted">
              Already have an account?{' '}
              <Link to="/login" className="link-underline font-bold text-brand">Sign in</Link>
            </p>
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          className="spartan-dark greek-border on-dark relative hidden min-h-[640px] overflow-hidden rounded-[2rem] p-10 text-white lg:flex lg:flex-col lg:justify-between"
        >
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
          <motion.div
            animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.65, 0.35] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-brand/40 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-gold/20 blur-3xl"
          />

          <div className="relative z-10">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.06 }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10"
            >
              <Compass className="h-8 w-8 text-gold" />
            </motion.div>
            <span className="eyebrow eyebrow-gold mt-8"><Compass className="h-3.5 w-3.5" /> Start exploring</span>
            <h2 className="display-font mt-6 max-w-lg text-4xl font-extrabold leading-[1.15] tracking-[-0.03em]">
              Your campus,<br /><span className="gold-text">solved.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
              From the main gate to the farthest lab, LAKAD finds the fastest valid route through today's walkway network.
            </p>
          </div>

          <div className="relative z-10 mt-10 grid gap-3 sm:grid-cols-2">
            {[
              { icon: MapPin, title: '18 stops', text: 'Every walkway node connected' },
              { icon: CheckCircle2, title: 'Least time', text: 'Walking-time weighted routes' },
              { icon: ShieldCheck, title: 'Step-free', text: 'Avoid stairs when needed' },
              { icon: Sparkles, title: 'Live rules', text: 'Closures and holidays applied' },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.08, duration: 0.5 }}
                whileHover={{ y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={cn('shield-card rounded-2xl p-5', index === 0 && 'sm:col-span-2')}
              >
                <item.icon className="h-5 w-5 text-gold" />
                <p className="mt-3 text-sm font-extrabold">{item.title}</p>
                <p className="text-xs text-white/50">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.aside>
      </div>
    </div>
  )
}
