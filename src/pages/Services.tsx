import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Footprints,
  GraduationCap,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
  Sparkles,
  Timer,
  Users,
  X,
} from 'lucide-react'
import { CATEGORY_META } from '../components/categoryMeta'
import { PlaceArtwork } from '../components/PlaceArtwork'
import { Parallax } from '../components/Parallax'
import { ScrollReveal } from '../components/ScrollReveal'
import { BUILDINGS, BUILDING_BY_ID } from '../data/campus'
import { QUEUE_PRESETS, estimateService, type QueueLevel } from '../data/servicePaths'
import {
  SERVICE_CATEGORIES,
  getServiceCategory,
  getServicePlan,
  type ServiceCategory,
} from '../data/serviceGuides'
import { CAMPUS_QUERIES, findServiceMatches, getBuildingForQuery } from '../data/services'
import { useRouteScheduleStatus, useRouteScheduleStore } from '../store/useRouteScheduleStore'

const QUEUE_LEVELS: QueueLevel[] = ['light', 'normal', 'heavy']

const QUICK_REQUESTS = [
  { label: 'Enrollment', query: 'enrollment' },
  { label: 'Confiscated ID', query: 'confiscated id' },
  { label: 'Released ID', query: 'released id' },
  { label: 'Student ID', query: 'student id' },
  { label: 'Clearance', query: 'clearance' },
  { label: 'Records', query: 'records' },
]

export function Services() {
  const status = useRouteScheduleStatus()
  const setAccessibleOnly = useRouteScheduleStore((state) => state.setAccessibleOnly)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [category, setCategory] = useState<ServiceCategory | 'All'>('All')
  const [queue, setQueue] = useState<QueueLevel>('normal')
  const [startPoint, setStartPoint] = useState('entrance')
  const resultRef = useRef<HTMLElement>(null)

  const services = useMemo(() => {
    const matches = query.trim() ? findServiceMatches(query.trim()) : CAMPUS_QUERIES
    return category === 'All' ? matches : matches.filter((service) => getServiceCategory(service.id) === category)
  }, [query, category])

  const selectedService = services.find((service) => service.id === selectedId)
  const selectedBuilding = selectedService ? getBuildingForQuery(selectedService) : undefined
  const plan = useMemo(
    () => (selectedService ? estimateService(selectedService, queue, startPoint, status.options) : null),
    [selectedService, queue, startPoint, status.options],
  )

  useEffect(() => {
    if (selectedId) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selectedId, queue])

  const pickService = (term: string) => {
    setQuery(term)
    setSelectedId(findServiceMatches(term)[0]?.id ?? null)
  }

  const lastStop = plan?.path.steps[plan.path.steps.length - 1]?.buildingId ?? selectedBuilding?.id ?? 'entrance'

  return (
    <div className="page-container relative overflow-hidden pb-20 pt-12">
      <Parallax distance={80} className="pointer-events-none absolute -right-24 -top-24 h-72 w-72">
        <span className="ambient-orb block h-full w-full" />
      </Parallax>
      <ScrollReveal direction="up" className="relative">
        <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Campus services</span>
        <h1 className="mt-5 page-title text-ink">
          Know the fastest way there.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed muted">
          Search what you need, pick a service, and follow the exact counters, least-time walking route, and queue estimate for today's campus rules.
        </p>
      </ScrollReveal>

      {(status.campusClosed || status.closedEdges.size > 0) && (
        <div className="notice notice-danger mt-6 flex flex-wrap items-center gap-3 px-5 py-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-extrabold text-red-800">
              {status.campusClosed ? 'Campus navigation is closed today' : 'Some walkways are closed today'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-700">
              {status.reasons.filter((reason) => status.campusClosed ? !reason.startsWith('Closed walkway:') : true).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <ScrollReveal direction="up" delay={0.04} className="mt-8">
        <div className="guide-feature relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow eyebrow-gold"><GraduationCap className="h-3.5 w-3.5" /> Start here</span>
              <h2 className="display-font mt-4 text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                Enrollment guide: every counter, requirement, and route
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                Choose new student, transferee, or returning student. Check off documents and counters as you go; your progress stays saved on this device.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold text-white/55">
                <span className="guide-feature-pill">Document checklist</span>
                <span className="guide-feature-pill">College-specific routes</span>
                <span className="guide-feature-pill">Saved progress</span>
              </div>
            </div>
            <Link to="/services/enrollment" className="btn-primary shrink-0">
              Open enrollment guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal direction="scale" delay={0.08} className="surface relative mt-8 p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="control-shell flex flex-1 items-center gap-3 px-4 py-3">
            <Search className="h-5 w-5 shrink-0 text-brand" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSelectedId(null)
              }}
              placeholder="Try “enrollment”, “clearance”, “released ID”..."
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-ink/35"
              aria-label="Search campus services"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSelectedId(null)
                }}
                className="btn-ghost"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="metric-tile px-4 py-3 text-xs font-extrabold text-ink/60">
            {services.length} service{services.length === 1 ? '' : 's'}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK_REQUESTS.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => pickService(item.query)}
              className={`chip ${query === item.query ? 'chip-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/8 pt-5">
          <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">Filter</span>
          <button type="button" onClick={() => setCategory('All')} className={`chip ${category === 'All' ? 'chip-active' : ''}`}>
            All services
          </button>
          {SERVICE_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`chip ${category === item ? 'chip-active' : ''}`}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>
      </ScrollReveal>

      <AnimatePresence mode="wait">
        {selectedService && selectedBuilding && plan && (
          <motion.section
            key={selectedService.id}
            ref={resultRef}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="surface mt-8 scroll-mt-24 overflow-hidden"
          >
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <PlaceArtwork building={selectedBuilding} className="h-56 sm:h-72 lg:h-full lg:min-h-[320px]" />
              <div className="p-6 sm:p-8">
                <span className="eyebrow"><MapPin className="h-3.5 w-3.5" /> Where to get it</span>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">{selectedBuilding.name}</h2>
                <p className="mt-2 text-sm font-bold text-brand">{selectedService.prompt}</p>
                <p className="mt-4 text-sm leading-relaxed muted">{selectedService.answer}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="chip"><Building2 className="h-3.5 w-3.5 text-brand" /> {selectedService.office ?? selectedBuilding.shortName}</span>
                  <span className="chip"><MapPin className="h-3.5 w-3.5 text-brand" /> Building #{selectedBuilding.planNumber}</span>
                  <span className="chip"><Timer className="h-3.5 w-3.5 text-brand" /> ~{plan.totalMinutes} min total</span>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link to={`/services/${selectedService.id}`} className="btn-primary">
                    Open step-by-step guide <BookOpenCheck className="h-4 w-4" />
                  </Link>
                  <Link to={`/places/${selectedBuilding.id}`} className="btn-secondary">
                    Open building <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link to={`/map?destination=${selectedBuilding.id}`} className="btn-secondary">
                    View on map <MapPin className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="spartan-dark greek-border on-dark border-t border-gold/20 p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-xl">
                  <span className="eyebrow eyebrow-gold"><Navigation className="h-3.5 w-3.5" /> Exact service path</span>
                  <h3 className="display-font mt-4 text-2xl font-extrabold leading-snug">{plan.path.overview}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/55">{plan.path.queueHint}</p>
                </div>
                <motion.div
                  key={`${selectedService.id}-${queue}`}
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="shield-card min-w-[210px] rounded-2xl px-5 py-4 text-center"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold/70">Estimated total</p>
                  <p className="display-font mt-1 text-3xl font-extrabold">
                    ~{plan.totalMinutes}<span className="ml-1 text-sm text-white/50">min</span>
                  </p>
                  <p className="mt-1 text-[10px] text-white/55">
                    {plan.walkMinutes} min walk · {plan.counterMinutes} min counters
                  </p>
                </motion.div>
              </div>

              <label className="mt-6 block">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold/70">Starting from</span>
                <select
                  value={startPoint}
                  onChange={(event) => setStartPoint(event.target.value)}
                  className="field modern-field mt-2 max-w-sm bg-white/95"
                >
                  {BUILDINGS.map((building) => (
                    <option key={building.id} value={building.id}>{building.name}</option>
                  ))}
                </select>
              </label>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                {QUEUE_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setQueue(level)}
                    className={`chip ${queue === level ? 'chip-active' : 'border-white/20 bg-white/5 text-white/70 hover:border-gold/50 hover:text-gold'}`}
                  >
                    <Users className="h-3.5 w-3.5" /> {QUEUE_PRESETS[level].label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAccessibleOnly(!status.accessibleOnly)}
                  className={`chip ${status.accessibleOnly ? 'chip-active' : 'border-white/20 bg-white/5 text-white/70 hover:border-gold/50 hover:text-gold'}`}
                >
                  <Accessibility className="h-3.5 w-3.5" /> Step-free only
                </button>
                <span className="ml-auto text-[11px] text-white/50">{QUEUE_PRESETS[queue].note}</span>
              </div>

              {!plan.route.found && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <p className="text-xs leading-relaxed text-red-100">
                    {plan.route.reason ?? 'Some walking legs cannot be routed with today’s rules.'}
                  </p>
                </div>
              )}
            </div>

            <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr]">
              <ol className="relative">
                {plan.items.map((item, index) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.4 }}
                    className="relative flex gap-4 pb-5 last:pb-0"
                  >
                    <div className="flex flex-col items-center">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.kind === 'walk' ? 'bg-gold/15 text-bronze' : 'bg-brand/10 text-brand'}`}>
                        {item.kind === 'walk' ? <Footprints className="h-4 w-4" /> : <ClipboardCheck className="h-4 w-4" />}
                      </span>
                      {index < plan.items.length - 1 && <span className="mt-2 w-px flex-1 bg-ink/10" />}
                    </div>
                    <div className="surface-soft min-w-0 flex-1 rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-ink">{item.title}</p>
                          <p className="mt-1 text-xs leading-relaxed muted">{item.detail}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-extrabold text-brand">
                          {item.minutes} min
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.kind === 'walk' ? (
                          <>
                            <span className="chip !py-1"><RouteIcon className="h-3.5 w-3.5 text-brand" /> {item.distanceMeters} m</span>
                            <span className="chip !py-1"><Navigation className="h-3.5 w-3.5 text-brand" /> {item.route.hops} segment{item.route.hops === 1 ? '' : 's'}</span>
                          </>
                        ) : (
                          <>
                            <span className="chip !py-1"><Building2 className="h-3.5 w-3.5 text-brand" /> {BUILDING_BY_ID[item.buildingId]?.shortName ?? item.buildingId}</span>
                            {item.office && <span className="chip !py-1"><ClipboardCheck className="h-3.5 w-3.5 text-brand" /> {item.office}</span>}
                            {item.floor && <span className="chip !py-1">{item.floor}</span>}
                            {item.queueSensitive && <span className="chip !py-1 text-brand"><Users className="h-3.5 w-3.5" /> queue-dependent</span>}
                          </>
                        )}
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ol>

              <aside className="space-y-5">
                <div className="surface-soft rounded-2xl p-5">
                  <p className="eyebrow">Before you go</p>
                  <ul className="mt-4 space-y-2.5">
                    {plan.path.requirements.length ? (
                      plan.path.requirements.map((requirement) => (
                        <li key={requirement} className="flex gap-2 text-xs leading-relaxed text-ink/70">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {requirement}
                        </li>
                      ))
                    ) : (
                      <li className="flex gap-2 text-xs text-ink/70">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" /> No special requirements.
                      </li>
                    )}
                  </ul>
                </div>

                <div className="surface-soft rounded-2xl p-5">
                  <p className="eyebrow">Time breakdown</p>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-ink/65">
                      <span className="flex items-center gap-2"><Footprints className="h-4 w-4 text-bronze" /> Walking</span>
                      <span>{plan.walkMinutes} min</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                      <motion.div
                        className="h-full rounded-full bg-bronze"
                        animate={{ width: `${plan.totalMinutes ? (plan.walkMinutes / plan.totalMinutes) * 100 : 0}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold text-ink/65">
                      <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-brand" /> Counters</span>
                      <span>{plan.counterMinutes} min</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                      <motion.div
                        className="h-full rounded-full bg-brand"
                        animate={{ width: `${plan.totalMinutes ? (plan.counterMinutes / plan.totalMinutes) * 100 : 0}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <p className="pt-1 text-[11px] muted">
                      {QUEUE_PRESETS[queue].label} sets counter time to {Math.round(QUEUE_PRESETS[queue].multiplier * 100)}% of the base estimate.
                    </p>
                  </div>
                </div>

                <Link
                  to={`/map?from=${startPoint}&destination=${lastStop}&service=${selectedService.id}&queue=${queue}`}
                  className="btn-primary spartan-cta w-full py-3"
                >
                  Trace this path on the map <Navigation className="h-4 w-4" />
                </Link>
                <p className="text-center text-[11px] muted">
                  The map draws every walking leg between your counters.
                </p>
              </aside>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <h2 className="page-title-sm mt-10 text-ink">Choose a service</h2>

      {services.length ? (
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          {services.map((service, index) => {
            const building = getBuildingForQuery(service)
            const meta = building ? CATEGORY_META[building.category] : undefined
            const minutes = estimateService(service, 'normal', 'entrance', status.options).totalMinutes

            const guide = getServicePlan(service.id)
            const steps = guide?.steps.length ?? 1

            return (
              <motion.article
                key={service.id}
                whileHover={{ y: -4 }}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`surface flex flex-col p-6 text-left ${selectedId === service.id ? 'ring-2 ring-brand/30' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="eyebrow"><ClipboardCheck className="h-3.5 w-3.5" /> {getServiceCategory(service.id)}</span>
                    <h3 className="mt-3 text-lg font-extrabold tracking-tight text-ink">{service.prompt}</h3>
                  </div>
                  {meta && (
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: meta.accent, backgroundColor: `${meta.accent}14` }}
                    >
                      {meta.label}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed muted">{service.answer}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="chip"><Building2 className="h-3.5 w-3.5 text-brand" /> {service.office ?? building?.shortName ?? 'Campus office'}</span>
                  {building && <span className="chip"><MapPin className="h-3.5 w-3.5 text-brand" /> Building #{building.planNumber}</span>}
                  <span className="chip"><Timer className="h-3.5 w-3.5 text-brand" /> ~{minutes} min</span>
                  <span className="chip"><BookOpenCheck className="h-3.5 w-3.5 text-brand" /> {steps} step{steps === 1 ? '' : 's'}</span>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSelectedId(service.id)} className="btn-secondary !py-2 !text-xs">
                    Show exact path <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <Link to={`/services/${service.id}`} className="btn-primary !py-2 !text-xs">
                    Open guide <BookOpenCheck className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            )
          })}
        </div>
      ) : (
        <div className="surface mt-8 flex flex-col items-center px-6 py-20 text-center">
          <span className="icon-tile h-16 w-16">
            <Search className="h-7 w-7" />
          </span>
          <h2 className="mt-5 text-xl font-extrabold text-ink">No service found</h2>
          <p className="mt-2 max-w-sm text-sm muted">Try another keyword like enrollment, ID, clearance, records, or guidance.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setSelectedId(null)
            }}
            className="btn-secondary mt-6"
          >
            Show all services
          </button>
        </div>
      )}
    </div>
  )
}
