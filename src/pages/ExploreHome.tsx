import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { BrandMark } from '../components/BrandMark'
import { Parallax } from '../components/Parallax'
import {
  Accessibility,
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Info,
  Link2,
  MapPin,
  Navigation,
  RotateCcw,
  Route,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Swords,
  Timer,
} from 'lucide-react'
import { BUILDING_BY_ID } from '../data/campus'
import { NODES } from '../data/graph'
import {
  findRouteAlternatives,
  findRouteWithWaypoints,
  nodeLabel,
  ROUTE_PREFERENCES,
  ROUTE_PREFERENCE_LABELS,
  type RoutePreference,
} from '../data/pathfinding'
import { useRouteScheduleStatus, useRouteScheduleStore } from '../store/useRouteScheduleStore'

const EMBERS = [
  { left: '9%', top: '74%', size: 4, delay: 0, duration: 7 },
  { left: '22%', top: '86%', size: 3, delay: 1.4, duration: 8 },
  { left: '36%', top: '70%', size: 5, delay: 0.7, duration: 6.4 },
  { left: '58%', top: '88%', size: 3, delay: 2.1, duration: 7.8 },
  { left: '71%', top: '76%', size: 4, delay: 0.4, duration: 6.9 },
  { left: '87%', top: '84%', size: 3, delay: 1.8, duration: 8.4 },
]

const ROUTE_TAGS = ['Smart route modes', 'Waypoint routing', 'Closure-aware steps']

const QUICK_ROUTES = [
  { label: 'Gate → Services', from: 'n-gate', to: 'n-services' },
  { label: 'Gate → CICS', from: 'n-gate', to: 'n-cics' },
  { label: 'Services → FDC', from: 'n-services', to: 'n-fdc' },
  { label: 'Gate → AEB', from: 'n-gate', to: 'n-aeb' },
]

const FEATURES = [
  { label: 'Route choices', text: 'Compare least time, shortest walk, and fewest-segment paths instantly.', icon: Route },
  { label: 'Closure-aware routing', text: 'Admin-set closures and holidays reroute every result around blocked walkways.', icon: Compass },
  { label: 'Step-free paths', text: 'Switch to accessible routing to avoid stairs and blocked links.', icon: ShieldCheck },
]

const PREFERENCE_ICONS: Record<RoutePreference, typeof Timer> = {
  time: Timer,
  distance: MapPin,
  hops: Route,
}

function parsePreference(value: string | null): RoutePreference {
  return value === 'distance' || value === 'hops' ? value : 'time'
}

const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
}

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
}

const pop: Variants = {
  hidden: { opacity: 0, scale: 0.86 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 320, damping: 22 },
  },
}

const NODE_OPTIONS = [...NODES.filter((node) => node.selectable !== false)].sort((a, b) => {
  if (a.building && !b.building) return -1
  if (!a.building && b.building) return 1
  if (a.building && b.building) {
    return (BUILDING_BY_ID[a.building]?.planNumber ?? 0) - (BUILDING_BY_ID[b.building]?.planNumber ?? 0)
  }
  return a.id.localeCompare(b.id)
})

export function ExploreHome() {
  const status = useRouteScheduleStatus()
  const accessibleOnly = useRouteScheduleStore((state) => state.accessibleOnly)
  const setAccessibleOnly = useRouteScheduleStore((state) => state.setAccessibleOnly)
  const [searchParams, setSearchParams] = useSearchParams()
  const destination = searchParams.get('destination')
  const from = searchParams.get('from')
  const viaParam = searchParams.get('via')
  const modeParam = searchParams.get('mode')
  const avoidParam = searchParams.get('avoid')
  const destinationNode = NODES.find((node) => node.building === destination)
  const startNode = NODES.find((node) => node.id === from || node.building === from)
  const viaNode = NODES.find((node) => node.id === viaParam || node.building === viaParam)
  const [start, setStart] = useState(startNode?.id ?? 'n-gate')
  const [goal, setGoal] = useState(destinationNode?.id ?? 'n-services')
  const [via, setVia] = useState(viaNode?.id ?? '')
  const [preference, setPreference] = useState<RoutePreference>(parsePreference(modeParam))
  const [avoidEdge, setAvoidEdge] = useState(avoidParam ?? '')
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [copied, setCopied] = useState<'directions' | 'link' | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const nextStart = NODES.find((node) => node.id === from || node.building === from)?.id ?? 'n-gate'
    const nextGoal = NODES.find((node) => node.id === destination)?.id ?? 'n-services'
    const nextVia = NODES.find((node) => node.id === viaParam || node.building === viaParam)?.id ?? ''
    setStart(nextStart)
    setGoal(nextGoal)
    setVia(nextVia)
    if (!destination || !BUILDING_BY_ID[destination]) return
    const frame = requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [from, destination, viaParam])

  useEffect(() => {
    setPreference(parsePreference(modeParam))
  }, [modeParam])

  useEffect(() => {
    setAvoidEdge(avoidParam ?? '')
  }, [avoidParam])

  const routeOptions = useMemo(
    () => ({
      ...status.options,
      preference,
      avoidEdges: avoidEdge ? new Set([avoidEdge]) : undefined,
    }),
    [status.options, preference, avoidEdge],
  )
  const waypoints = useMemo(() => (via ? [via] : []), [via])
  const result = useMemo(
    () => findRouteWithWaypoints(start, goal, waypoints, routeOptions),
    [start, goal, waypoints, routeOptions],
  )
  const alternatives = useMemo(
    () => findRouteAlternatives(start, goal, routeOptions, waypoints),
    [start, goal, routeOptions, waypoints],
  )
  const signature = `${start}-${via || 'direct'}-${goal}-${preference}-${avoidEdge}`
  const startNodeData = NODES.find((node) => node.id === start)
  const goalNodeData = NODES.find((node) => node.id === goal)
  const viaNodeData = NODES.find((node) => node.id === via)
  const startBuildingId = startNodeData?.building ?? 'entrance'
  const goalBuildingId = goalNodeData?.building ?? 'student-services'
  const viaBuildingId = viaNodeData?.building ?? via
  const checkedNodes = result.explored ?? result.visited
  const currentStep = result.steps.findIndex((_, index) => !completedSteps.has(index))
  const progress = result.steps.length ? (completedSteps.size / result.steps.length) * 100 : 0
  const activeAlternativeId = avoidEdge ? `detour:${avoidEdge}` : preference
  const activeLabel = alternatives.find((alternative) => alternative.id === activeAlternativeId)?.label
    ?? ROUTE_PREFERENCE_LABELS[preference]

  useEffect(() => {
    setCompletedSteps(new Set())
  }, [signature])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  const syncParams = (next: {
    start?: string
    goal?: string
    via?: string
    preference?: RoutePreference
    avoidEdge?: string
  } = {}) => {
    const params = new URLSearchParams(searchParams)
    params.set('from', next.start ?? start)
    params.set('destination', next.goal ?? goal)
    params.set('mode', next.preference ?? preference)
    if (next.via ?? via) params.set('via', next.via ?? via)
    else params.delete('via')
    if (next.avoidEdge ?? avoidEdge) params.set('avoid', next.avoidEdge ?? avoidEdge)
    else params.delete('avoid')
    setSearchParams(params, { replace: true })
  }

  const swap = () => {
    const nextStart = goal
    const nextGoal = start
    setStart(nextStart)
    setGoal(nextGoal)
    syncParams({ start: nextStart, goal: nextGoal })
  }

  const applyQuickRoute = (from: string, to: string) => {
    setStart(from)
    setGoal(to)
    setVia('')
    setPreference('time')
    setAvoidEdge('')
    syncParams({ start: from, goal: to, via: '', preference: 'time', avoidEdge: '' })
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const choosePreference = (next: RoutePreference) => {
    setPreference(next)
    setAvoidEdge('')
    syncParams({ preference: next, avoidEdge: '' })
  }

  const chooseAlternative = (next: RoutePreference, nextAvoidEdge: string) => {
    setPreference(next)
    setAvoidEdge(nextAvoidEdge)
    syncParams({ preference: next, avoidEdge: nextAvoidEdge })
  }

  const revealResults = () => {
    syncParams()
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const toggleStep = (index: number) => {
    setCompletedSteps((previous) => {
      const next = new Set(previous)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const copyDirections = async () => {
    const lines = [
      `${nodeLabel(result.source)} → ${nodeLabel(result.goal)}`,
      `${activeLabel} · ${result.minutes} min · ${result.distanceMeters} m`,
      ...result.steps.map((step, index) => `${index + 1}. ${step.instruction}`),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied('directions')
    } catch {
      setCopied(null)
    }
  }

  const copyLink = async () => {
    const params = new URLSearchParams()
    params.set('from', start)
    params.set('destination', goal)
    params.set('mode', preference)
    if (via) params.set('via', via)
    if (avoidEdge) params.set('avoid', avoidEdge)
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/explore?${params.toString()}`)
      setCopied('link')
    } catch {
      setCopied(null)
    }
  }

  return (
    <div className="pb-20">
      <section className="spartan-dark greek-border on-dark relative overflow-hidden border-b border-gold/20">
        <Parallax distance={60} className="pointer-events-none absolute -right-32 -top-24 h-[28rem] w-[28rem]">
          <motion.div
            animate={{ scale: [1, 1.16, 1], opacity: [0.25, 0.42, 0.25] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full rounded-full border-[48px] border-gold/[0.06]"
          />
        </Parallax>
        <Parallax distance={45} className="pointer-events-none absolute -left-40 bottom-[-12rem] h-[30rem] w-[30rem]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            className="h-full w-full rounded-full border border-dashed border-gold/[0.08]"
          />
        </Parallax>

        {EMBERS.map((ember, index) => (
          <span
            key={index}
            className="ember pointer-events-none"
            style={{
              left: ember.left,
              top: ember.top,
              width: ember.size,
              height: ember.size,
              animationDelay: `${ember.delay}s`,
              animationDuration: `${ember.duration}s`,
            }}
          />
        ))}

        <div className="page-container relative grid gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <motion.div variants={stagger} initial="hidden" animate="visible">
            <motion.span variants={rise} className="eyebrow eyebrow-gold">
              <Sparkles className="h-3.5 w-3.5" /> The LAKAD pathfinder
            </motion.span>
            <motion.h1
              variants={rise}
              className="page-title mt-7 max-w-2xl text-white"
            >
              Find the fastest way. <span className="gold-text">Own the march.</span>
            </motion.h1>
            <motion.p variants={rise} className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
              Compare walking times across the campus network. LAKAD reroutes around closed walkways, holidays, and non-accessible links.
            </motion.p>
            <motion.div variants={rise} className="mt-9 flex flex-wrap gap-3">
              <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                <Link to="/services/enrollment" className="btn-primary">
                  Enrollment guide <BookOpenCheck className="h-4 w-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                <Link to="/discover" className="btn-secondary border-gold/25 bg-white/5 text-white hover:bg-white/10">
                  Browse places <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                <Link to="/about" className="btn-ghost text-white/65 hover:bg-gold/10 hover:text-gold">How it works</Link>
              </motion.div>
              <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                <Link to="/map" className="btn-ghost text-white/65 hover:bg-gold/10 hover:text-gold">
                  Campus map <MapPin className="h-4 w-4" />
                </Link>
              </motion.div>
            </motion.div>
            <motion.div variants={stagger} className="mt-10 flex flex-wrap gap-2">
              {ROUTE_TAGS.map((label) => (
                <motion.span
                  key={label}
                  variants={pop}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/[0.06] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-gold/85"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {label}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="shield-card relative rounded-[2rem] px-6 pb-7 pt-12 sm:px-8">
              <motion.div
                initial={{ y: -60, opacity: 0, rotate: -12 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 16, delay: 0.3 }}
                className="absolute -top-10 left-1/2 -translate-x-1/2"
              >
                <BrandMark variant="hero" size={80} interactive={false} className="shield-glow shadow-2xl" />
              </motion.div>

              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow eyebrow-gold"><Navigation className="h-3.5 w-3.5" /> Route preview</span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-gold">
                  {activeLabel}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={signature}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="mt-6 space-y-2">
                    {result.path.slice(0, 5).map((id, index) => (
                      <motion.div
                        key={id}
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.06 }}
                        className="flex items-center gap-3"
                      >
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                          index === 0 || index === result.path.length - 1 ? 'bg-gold text-night' : 'bg-white/10 text-gold'
                        }`}>
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-bold text-white">{nodeLabel(id)}</span>
                        {index < Math.min(result.path.length - 1, 4) && <ArrowRight className="h-3.5 w-3.5 text-gold/40" />}
                      </motion.div>
                    ))}
                    {result.path.length > 5 && (
                      <p className="pl-10 text-xs font-bold text-white/45">+ {result.path.length - 5} more stops</p>
                    )}
                  </div>

                  <svg className="mt-5 h-10 w-full" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
                    <motion.path
                      d="M4 30C60 30 72 8 122 8s72 24 174 4"
                      fill="none"
                      stroke="rgba(229,169,58,.65)"
                      strokeWidth="2"
                      strokeDasharray="5 7"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.3, ease: 'easeInOut' }}
                    />
                    <motion.circle cx="4" cy="30" r="4" fill="#e5a93a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }} />
                    <motion.circle cx="296" cy="12" r="4" fill="#e5a93a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1 }} />
                  </svg>
                </motion.div>
              </AnimatePresence>

              <div className="mt-3 grid grid-cols-3 gap-3 border-t border-gold/15 pt-5">
                {[
                  { label: 'Distance', value: result.found ? `${result.distanceMeters}m` : '—' },
                  { label: 'Stops', value: `${result.hops}` },
                  { label: 'Checked', value: `${checkedNodes.length}` },
                ].map((stat) => (
                  <div key={stat.label}>
                    <AnimatePresence mode="popLayout">
                      <motion.p
                        key={stat.value}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="stat-value text-xl font-extrabold text-white"
                      >
                        {stat.value}
                      </motion.p>
                    </AnimatePresence>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gold/60">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="page-container">
        <motion.section
          initial={{ opacity: 0, y: 34 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="surface marble-surface greek-border relative z-20 -mt-8 p-6 sm:p-8"
        >
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow"><Swords className="h-3.5 w-3.5" /> Issue the order</span>
              <h2 className="display-font section-title mt-3">Plot your march</h2>
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              revealResults()
            }}
          >
            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
              <motion.label whileHover={{ y: -3 }} htmlFor="start-node" className="block">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Start</span>
                <select
                  id="start-node"
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                  className="field modern-field mt-2 font-bold"
                >
                  {NODE_OPTIONS.map((node) => (
                    <option key={node.id} value={node.id}>{nodeLabel(node.id)}</option>
                  ))}
                </select>
              </motion.label>
              <motion.button
                type="button"
                onClick={swap}
                whileHover={{ rotate: 180, scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className="btn-secondary h-[46px] w-full md:w-[46px]"
                aria-label="Swap start and destination"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </motion.button>
              <motion.label whileHover={{ y: -3 }} htmlFor="goal-node" className="block">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Destination</span>
                <select
                  id="goal-node"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  className="field modern-field mt-2 font-bold"
                >
                  {NODE_OPTIONS.map((node) => (
                    <option key={node.id} value={node.id}>{nodeLabel(node.id)}</option>
                  ))}
                </select>
              </motion.label>
            </div>

            <div className="mt-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Popular routes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK_ROUTES.map((route) => (
                  <button
                    key={route.label}
                    type="button"
                    onClick={() => applyQuickRoute(route.from, route.to)}
                    className="soft-tag transition hover:border-brand/30 hover:text-brand"
                  >
                    <Compass className="h-3.5 w-3.5" /> {route.label}
                  </button>
                ))}
              </div>
            </div>

            <motion.label whileHover={{ y: -2 }} htmlFor="via-node" className="mt-4 block">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">
                Via stop <span className="font-medium normal-case tracking-normal text-ink/40">(optional)</span>
              </span>
              <select
                id="via-node"
                value={via}
                onChange={(event) => setVia(event.target.value)}
                className="field modern-field mt-2 font-bold"
              >
                <option value="">Direct route</option>
                {NODE_OPTIONS.filter((node) => node.id !== start && node.id !== goal).map((node) => (
                  <option key={node.id} value={node.id}>{nodeLabel(node.id)}</option>
                ))}
              </select>
            </motion.label>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ink/5 pt-6">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Route mode</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ROUTE_PREFERENCES.map((mode) => {
                    const Icon = PREFERENCE_ICONS[mode]
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => choosePreference(mode)}
                        aria-pressed={preference === mode}
                        className={`chip ${preference === mode ? 'chip-active' : ''}`}
                      >
                        <Icon className="h-3.5 w-3.5" /> {ROUTE_PREFERENCE_LABELS[mode]}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => setAccessibleOnly(!accessibleOnly)}
                    aria-pressed={accessibleOnly}
                    className={`chip ${accessibleOnly ? 'chip-active' : ''}`}
                  >
                    <Accessibility className="h-3.5 w-3.5" /> Step-free only {accessibleOnly ? 'on' : 'off'}
                  </button>
                </div>
              </div>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} type="submit" className="btn-primary spartan-cta">
                <Route className="h-4 w-4" /> Find path
              </motion.button>
            </div>
          </form>

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-6 grid gap-3 border-t border-ink/5 pt-6 sm:grid-cols-4">
            {[
              { label: 'Walking time', value: result.found ? `${result.minutes} min` : 'No route', icon: Timer },
              { label: 'Walking distance', value: result.found ? `${result.distanceMeters} m` : '—', icon: MapPin },
              { label: 'Closed walkways', value: `${status.closedEdges.size}`, icon: AlertTriangle },
              { label: 'Route options', value: `${alternatives.length}`, icon: Route },
            ].map((stat) => (
              <motion.div key={stat.label} variants={rise} className="metric-tile flex items-center gap-3 p-4">
                <span className="icon-tile h-9 w-9 shrink-0">
                  <stat.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <AnimatePresence mode="popLayout">
                    <motion.p
                      key={stat.value}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="stat-value truncate text-lg font-extrabold text-ink"
                    >
                      {stat.value}
                    </motion.p>
                  </AnimatePresence>
                  <p className="truncate text-[10px] font-bold uppercase tracking-wider muted">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {(status.campusClosed || status.closedEdges.size > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="notice notice-danger mt-6 flex flex-wrap items-center gap-3 px-5 py-4"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-extrabold text-red-800">
                {status.campusClosed ? 'Campus navigation is closed today' : 'Some walkways are closed today'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-red-700">
                {status.reasons.join(' · ')}
              </p>
            </div>
          </motion.div>
        )}

        <div ref={resultsRef} className="scroll-mt-24">
          <AnimatePresence mode="wait">
            <motion.section
              key={signature}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"
            >
              <div className="surface marble-surface greek-border p-6 sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="eyebrow"><ScrollText className="h-3.5 w-3.5" /> {activeLabel}</span>
                    <h2 className="display-font section-title mt-3 text-2xl">
                      {nodeLabel(start)}
                      {via && <span className="text-bronze"> → {nodeLabel(via)}</span>}
                      <span className="text-brand"> → </span>
                      {nodeLabel(goal)}
                    </h2>
                  </div>
                  {result.found && (
                    <div className="flex flex-wrap items-center gap-2">
                      <motion.span
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                        className="rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-extrabold text-bronze"
                      >
                        {result.minutes} min · {result.distanceMeters} m · {result.hops} hops
                      </motion.span>
                      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                        <Link
                          to={`/map?from=${startBuildingId}&destination=${goalBuildingId}&mode=${preference}${viaBuildingId ? `&via=${viaBuildingId}` : ''}${avoidEdge ? `&avoid=${avoidEdge}` : ''}`}
                          className="btn-secondary"
                        >
                          Open on map <MapPin className="h-4 w-4" />
                        </Link>
                      </motion.div>
                      <motion.button
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={copyLink}
                        className="btn-secondary"
                      >
                        {copied === 'link' ? 'Link copied' : 'Share'} <Link2 className="h-4 w-4" />
                      </motion.button>
                    </div>
                  )}
                </div>

                {result.found ? (
                  <>
                    <motion.div variants={stagger} initial="hidden" animate="visible" className="mt-6 flex flex-wrap items-center gap-2">
                      {result.path.map((id, index) => (
                        <motion.div key={id} variants={rise} className="flex items-center gap-2">
                          {index > 0 && <ArrowRight className="h-3.5 w-3.5 text-bronze/50" />}
                          <motion.span
                            whileHover={{ y: -3, scale: 1.04 }}
                            className={`rounded-xl px-3 py-2 text-xs font-extrabold ${
                              index === 0 || index === result.path.length - 1
                                ? 'bg-brand text-white shadow-lg shadow-brand/20'
                                : 'bg-canvas text-ink/70'
                            }`}
                          >
                            {nodeLabel(id)}
                          </motion.span>
                        </motion.div>
                      ))}
                    </motion.div>

                    <div className="mt-8 border-t border-ink/5 pt-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Step by step</p>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={copyDirections} className="chip">
                            {copied === 'directions' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copied === 'directions' ? 'Copied' : 'Copy steps'}
                          </button>
                          <button type="button" onClick={() => setCompletedSteps(new Set())} className="chip">
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </button>
                        </div>
                      </div>
                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/8">
                        <motion.div
                          animate={{ width: `${progress}%` }}
                          transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                          className="h-full rounded-full bg-gradient-to-r from-brand to-gold"
                        />
                      </div>
                      <motion.ol variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-5">
                        {result.steps.map((step, index) => {
                          const completed = completedSteps.has(index)
                          const active = index === currentStep
                          return (
                            <motion.li key={`${step.instruction}-${index}`} variants={rise} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <button
                                  type="button"
                                  onClick={() => toggleStep(index)}
                                  aria-current={active ? 'step' : undefined}
                                  aria-label={`${completed ? 'Mark as not done' : 'Mark as done'}: ${step.instruction}`}
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold transition-colors ${
                                    completed
                                      ? 'border-brand bg-brand text-white'
                                      : active
                                        ? 'border-brand bg-brand/10 text-brand shadow-md shadow-brand/10'
                                        : 'border-gold/30 bg-gold/10 text-bronze'
                                  }`}
                                >
                                  {completed ? <Check className="h-4 w-4" /> : index + 1}
                                </button>
                                {index < result.steps.length - 1 && (
                                  <motion.span
                                    initial={{ scaleY: 0 }}
                                    whileInView={{ scaleY: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: 0.15 }}
                                    style={{ originY: 0 }}
                                    className="my-1 w-px flex-1 bg-gradient-to-b from-gold/60 to-ink/10"
                                  />
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleStep(index)}
                                className={`min-w-0 flex-1 pb-6 pt-1 text-left ${completed ? 'opacity-60' : ''}`}
                              >
                                <p className={`text-sm font-bold text-ink ${completed ? 'line-through' : ''}`}>
                                  {step.instruction}
                                </p>
                                <p className="mt-1 text-xs muted">
                                  ≈ {step.distance} m · {step.minutes} min · {step.walkway}
                                  {!step.accessible && ' · has steps'}
                                </p>
                              </button>
                            </motion.li>
                          )
                        })}
                        {result.steps.length === 0 && (
                          <li className="text-sm muted">Start and destination are the same stop.</li>
                        )}
                      </motion.ol>
                    </div>
                  </>
                ) : (
                  <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-10 flex flex-col items-center rounded-2xl bg-canvas px-6 py-14 text-center">
                    <Info className="h-8 w-8 text-brand" />
                    <p className="mt-4 text-lg font-extrabold text-ink">No path found</p>
                    <p className="mt-2 max-w-sm text-sm muted">{result.reason ?? 'These stops are not connected in the current network.'}</p>
                  </motion.div>
                )}
              </div>

              <div className="surface marble-surface greek-border p-6 sm:p-8">
                <span className="eyebrow"><Route className="h-3.5 w-3.5" /> Route overview</span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">
                  {checkedNodes.length} network nodes checked
                </h2>
                <p className="mt-3 text-sm leading-relaxed muted">
                  LAKAD compares {activeLabel.toLowerCase()} routing with today's closure and accessibility rules
                  {via ? `, passing through ${nodeLabel(via)}` : ''}. Pick another route below or check off steps as you walk.
                </p>

                <div className="mt-6 border-t border-ink/5 pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Compare routes</p>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-ink/40">
                      {alternatives.length} option{alternatives.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {alternatives.length > 0 ? alternatives.map((alternative) => {
                      const Icon = PREFERENCE_ICONS[alternative.preference]
                      const selected = alternative.id === activeAlternativeId
                      return (
                        <button
                          key={alternative.id}
                          type="button"
                          onClick={() => chooseAlternative(alternative.preference, alternative.avoidEdge ?? '')}
                          aria-pressed={selected}
                          className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
                            selected
                              ? 'border-brand/25 bg-brand/8 shadow-sm'
                              : 'border-ink/5 bg-white/70 hover:border-gold/35 hover:bg-gold/5'
                          }`}
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            selected ? 'bg-brand text-white' : 'bg-canvas text-brand'
                          }`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-extrabold text-ink">
                              {alternative.label}
                            </span>
                            <span className="block text-[11px] muted">
                              {alternative.result.minutes} min · {alternative.result.distanceMeters} m · {alternative.result.hops} segments
                            </span>
                          </span>
                          {selected ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                          ) : (
                            <ArrowRight className="h-4 w-4 shrink-0 text-ink/30" />
                          )}
                        </button>
                      )
                    }) : (
                      <p className="rounded-xl bg-canvas px-3 py-3 text-xs muted">
                        Only one viable route is available with the current closures and step-free setting.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-1.5">
                  {checkedNodes.map((id, index) => (
                    <motion.span
                      key={`${id}-${index}`}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: Math.min(index * 0.025, 0.35), type: 'spring', stiffness: 320, damping: 20 }}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                        result.path.includes(id) ? 'bg-brand text-white' : 'bg-canvas text-ink/50'
                      }`}
                      title={`Node checked ${index + 1}`}
                    >
                      {index + 1}. {nodeLabel(id)}
                    </motion.span>
                  ))}
                </div>

                <div className="mt-8 border-t border-ink/5 pt-6">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Quick tips</p>
                  <div className="mt-4 space-y-3">
                    {[
                      'Compare route modes before you leave.',
                      'Add a via stop to run an errand on the way.',
                      'Check off each step as you reach it.',
                    ].map((tip, index) => (
                      <div key={tip} className="flex gap-3 rounded-xl bg-white/70 p-3 shadow-sm">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/8 text-[11px] font-extrabold text-brand">
                          {index + 1}
                        </span>
                        <p className="text-xs leading-relaxed text-ink/70">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          </AnimatePresence>
        </div>

        <section className="mt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <span className="eyebrow"><Compass className="h-3.5 w-3.5" /> Why LAKAD</span>
              <h2 className="display-font section-title mt-3">A clearer way to move.</h2>
              <p className="mt-2 max-w-2xl text-sm muted">Everything you need to get from here to there, without the guesswork.</p>
            </div>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-6 grid gap-5 md:grid-cols-3">
            {FEATURES.map((item) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.label}
                  variants={rise}
                  whileHover={{ y: -9, rotateX: 2 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ transformPerspective: 800 }}
                  className="surface marble-surface greek-border relative overflow-hidden p-6 text-left"
                >
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/8 text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="display-font relative mt-5 text-xl font-extrabold tracking-tight text-ink">{item.label}</h3>
                  <p className="relative mt-1 text-xs font-extrabold uppercase tracking-wider text-bronze">Campus ready</p>
                  <p className="relative mt-3 text-sm leading-relaxed muted">{item.text}</p>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    style={{ originX: 0 }}
                    className="greek-divider relative mt-5"
                  />
                </motion.div>
              )
            })}
          </motion.div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="spartan-dark greek-border on-dark relative mt-16 overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12"
        >
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.12]" />
          <div className="relative">
            <div>
              <span className="eyebrow eyebrow-gold"><Swords className="h-3.5 w-3.5" /> Made for every step</span>
              <h2 className="display-font mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Every stop moves <span className="gold-text">as one.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/65">
                A route is only as strong as its weakest connection. LAKAD checks every reachable stop and returns a path you can follow with confidence.
              </p>
              <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Plan', text: 'Choose your start and destination stops.' },
                  { label: 'Solve', text: 'Compare walking times and avoid closed links.' },
                  { label: 'Walk', text: 'Follow the fastest route, one step at a time.' },
                ].map((item, index) => (
                  <motion.div key={item.label} variants={rise} className="rounded-2xl border border-gold/15 bg-white/[0.04] p-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold/70">
                      {String(index + 1).padStart(2, '0')} · {item.label}
                    </p>
                    <p className="mt-2 text-sm font-bold">{item.text}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}
