import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  Footprints,
  MapPin,
  Navigation,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { BUILDING_BY_ID } from '../data/campus'
import { findShortestPath } from '../data/pathfinding'
import { QUEUE_PRESETS, type QueueLevel } from '../data/servicePaths'
import {
  COLLEGE_OPTIONS,
  ENROLLMENT_STAGES,
  getEnrollmentPlan,
  getRelatedServices,
  getServiceCategory,
  getServicePlan,
  type EnrollmentStage,
  type GuideStep,
} from '../data/serviceGuides'
import { CAMPUS_QUERIES } from '../data/services'
import { useChecklistStore } from '../store/useChecklistStore'
import { useRouteScheduleStatus, useRouteScheduleStore } from '../store/useRouteScheduleStore'

const QUEUE_LEVELS: QueueLevel[] = ['light', 'normal', 'heavy']

export function ServiceGuidePage() {
  const { serviceId = '' } = useParams()
  const status = useRouteScheduleStatus()
  const setAccessibleOnly = useRouteScheduleStore((state) => state.setAccessibleOnly)
  const checkedIds = useChecklistStore((state) => state.checkedIds)
  const toggleChecked = useChecklistStore((state) => state.toggleChecked)
  const resetChecked = useChecklistStore((state) => state.resetChecked)

  const [stage, setStage] = useState<EnrollmentStage>('new')
  const [collegeId, setCollegeId] = useState('engineering')
  const [queue, setQueue] = useState<QueueLevel>('normal')

  const isEnrollment = serviceId === 'enrollment'
  const service = CAMPUS_QUERIES.find((item) => item.id === serviceId)
  const guide = useMemo(
    () => (isEnrollment ? getEnrollmentPlan(stage) : getServicePlan(serviceId)),
    [isEnrollment, serviceId, stage],
  )

  const selectedCollege = COLLEGE_OPTIONS.find((option) => option.id === collegeId) ?? COLLEGE_OPTIONS[1]

  const steps = useMemo<GuideStep[]>(() => {
    if (!guide) return []
    return guide.steps.map((step) =>
      step.collegeDependent
        ? {
            ...step,
            buildingId: selectedCollege.buildingId,
            office: `${selectedCollege.label} Dean / Program Chair`,
          }
        : step,
    )
  }, [guide, selectedCollege])

  const legs = useMemo(() => {
    let previous = 'entrance'
    return steps.map((step) => {
      const from = previous
      const route = findShortestPath(from, step.buildingId, status.options)
      previous = step.buildingId
      const adjustedMinutes = step.queueSensitive
        ? Math.max(1, Math.round(step.minutes * QUEUE_PRESETS[queue].multiplier))
        : step.minutes
      return { step, route, from, adjustedMinutes }
    })
  }, [steps, status.options, queue])

  const prefix = `${serviceId}:${isEnrollment ? stage : 'general'}:`
  const stepKey = (id: string) => `${prefix}step:${id}`
  const documentKey = (id: string) => `${prefix}document:${id}`

  const completedSteps = steps.filter((step) => checkedIds.includes(stepKey(step.id))).length
  const completedDocuments = guide?.documents.filter((document) => checkedIds.includes(documentKey(document.id))).length ?? 0
  const totalChecklist = steps.length + (guide?.documents.length ?? 0)
  const completedChecklist = completedSteps + completedDocuments
  const progress = totalChecklist ? Math.round((completedChecklist / totalChecklist) * 100) : 0
  const walkMinutes = legs.reduce((total, leg) => total + leg.route.minutes, 0)
  const counterMinutes = legs.reduce((total, leg) => total + leg.adjustedMinutes, 0)
  const totalMinutes = walkMinutes + counterMinutes
  const lastStop = steps[steps.length - 1]?.buildingId ?? 'student-services'
  const related = useMemo(() => getRelatedServices(serviceId), [serviceId])

  if (!service || !guide) {
    return (
      <div className="page-container py-20">
        <div className="surface mx-auto max-w-xl p-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/8 text-brand">
            <BookOpenCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-6 text-2xl font-extrabold text-ink">Guide not found</h1>
          <p className="mt-3 text-sm muted">That service does not have a guide yet.</p>
          <Link to="/services" className="btn-primary mt-7">Back to services <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container relative pb-20 pt-10">
      <section className="spartan-dark greek-border on-dark relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/services" className="inline-flex items-center gap-2 text-xs font-bold text-white/60 hover:text-gold">
              <ArrowLeft className="h-4 w-4" /> All services
            </Link>
            <span className="eyebrow eyebrow-gold"><Sparkles className="h-3.5 w-3.5" /> Guided campus transaction</span>
          </div>

          <div className="mt-10 max-w-3xl">
            <h1 className="page-title-sm">{guide.title}</h1>
            <p className="mt-5 text-sm leading-relaxed text-white/65 sm:text-base">{guide.summary}</p>
          </div>

          <div className="mt-9 grid gap-3 sm:grid-cols-3">
            <div className="guide-metric">
              <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold/75"><Clock3 className="h-3.5 w-3.5" /> Estimated time</span>
              <strong className="display-font mt-2 block text-2xl">~{totalMinutes} min</strong>
              <span className="mt-1 text-[11px] text-white/45">{walkMinutes} min walking · {counterMinutes} min counters</span>
            </div>
            <div className="guide-metric">
              <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold/75"><MapPin className="h-3.5 w-3.5" /> Counter stops</span>
              <strong className="display-font mt-2 block text-2xl">{steps.length} stops</strong>
              <span className="mt-1 text-[11px] text-white/45">Starting from the pedestrian entrance</span>
            </div>
            <div className="guide-metric">
              <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold/75"><FileText className="h-3.5 w-3.5" /> To prepare</span>
              <strong className="display-font mt-2 block text-2xl">{guide.documents.length} items</strong>
              <span className="mt-1 text-[11px] text-white/45">Progress saved on this device</span>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={`/map?from=entrance&destination=${lastStop}&service=${serviceId}&queue=${queue}`} className="btn-primary">
              Trace the full path <Navigation className="h-4 w-4" />
            </Link>
            <a href="#guide-steps" className="btn-secondary border-white/20 bg-white/5 text-white hover:bg-white/10">
              Start checklist <CheckCircle2 className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="surface mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow"><Users className="h-3.5 w-3.5" /> Who are you?</p>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">
              {isEnrollment ? 'Choose your enrollment path' : 'Service details'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUEUE_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setQueue(level)}
                className={`chip ${queue === level ? 'chip-active' : ''}`}
                aria-pressed={queue === level}
              >
                {QUEUE_PRESETS[level].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAccessibleOnly(!status.accessibleOnly)}
              className={`chip ${status.accessibleOnly ? 'chip-active' : ''}`}
              aria-pressed={status.accessibleOnly}
            >
              Step-free only
            </button>
          </div>
        </div>

        {isEnrollment ? (
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {ENROLLMENT_STAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStage(item.id)}
                className={`guide-stage ${stage === item.id ? 'is-active' : ''}`}
                aria-pressed={stage === item.id}
              >
                <span className="text-sm font-extrabold text-ink">{item.short}</span>
                <span className="mt-1 block text-xs muted">{item.subtitle}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed muted">
            {service.answer} This guide lists the exact counters and walking legs in the order you should visit them.
          </p>
        )}

        {isEnrollment && (
          <label className="mt-6 block max-w-sm">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/55">Admitting college</span>
            <select value={collegeId} onChange={(event) => setCollegeId(event.target.value)} className="field mt-2">
              {COLLEGE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/8 pt-5">
          <div className="min-w-[180px] flex-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-ink/55">
              <span>Your checklist progress</span>
              <span>{progress}%</span>
            </div>
            <div className="guide-progress-track mt-2">
              <motion.div
                className="guide-progress-fill"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </div>
          <button type="button" onClick={() => resetChecked(prefix)} className="btn-ghost">
            <RotateCcw className="h-4 w-4" /> Reset this guide
          </button>
        </div>
      </section>

      <div id="guide-steps" className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow"><BookOpenCheck className="h-3.5 w-3.5" /> Campus route</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Do these in order</h2>
            </div>
            <span className="rounded-full bg-brand/8 px-3 py-1.5 text-xs font-extrabold text-brand">
              {completedSteps} of {steps.length} steps done
            </span>
          </div>

          <ol className="mt-8 space-y-4">
            {legs.map(({ step, route, from, adjustedMinutes }, index) => {
              const checked = checkedIds.includes(stepKey(step.id))
              const building = BUILDING_BY_ID[step.buildingId]
              const stepDocuments = guide.documents.filter((document) => step.documents.includes(document.id))

              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(index * 0.05, 0.3) }}
                  className={`guide-step ${checked ? 'is-complete' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleChecked(stepKey(step.id))}
                    className="guide-check-button"
                    aria-pressed={checked}
                    aria-label={checked ? `Mark ${step.title} as not done` : `Mark ${step.title} as done`}
                  >
                    {checked ? <Check className="h-4 w-4" /> : <span>{index + 1}</span>}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className={`text-base font-extrabold tracking-tight ${checked ? 'text-ink/45 line-through' : 'text-ink'}`}>
                          {step.title}
                        </h3>
                        <p className="mt-1 text-xs font-bold text-brand">{step.office}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand/8 px-2.5 py-1 text-[11px] font-extrabold text-brand">
                        {adjustedMinutes} min
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed muted">{step.action}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="chip !py-1"><Building2 className="h-3.5 w-3.5 text-brand" /> {building?.shortName ?? step.buildingId}</span>
                      <span className="chip !py-1"><MapPin className="h-3.5 w-3.5 text-brand" /> {step.floor ?? 'Campus office'}</span>
                      {from === step.buildingId ? (
                        <span className="chip !py-1">Same building</span>
                      ) : (
                        <span className="chip !py-1"><Footprints className="h-3.5 w-3.5 text-bronze" /> {route.minutes} min walk · {route.distanceMeters} m</span>
                      )}
                      {step.queueSensitive && <span className="chip !py-1 text-brand"><Users className="h-3.5 w-3.5" /> queue-dependent</span>}
                    </div>

                    {stepDocuments.length > 0 && (
                      <div className="mt-4 rounded-xl border border-brand/10 bg-brand/[0.04] p-3">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand/70">Bring to this counter</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {stepDocuments.map((document) => (
                            <span key={document.id} className="rounded-lg bg-white/80 px-2 py-1 text-[11px] font-semibold text-ink/65">
                              {document.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {step.tip && (
                      <p className="mt-3 flex gap-2 text-xs leading-relaxed text-ink/55">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" /> {step.tip}
                      </p>
                    )}

                    {!route.found && (
                      <div className="mt-3 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        {route.reason ?? 'This walking leg is unavailable under today’s campus rules.'}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link to={`/map?from=${from}&destination=${step.buildingId}&queue=${queue}`} className="btn-secondary !py-2 !text-xs">
                        View leg on map <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link to={`/places/${step.buildingId}`} className="btn-ghost !py-2 !text-xs">
                        Building details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </section>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="surface p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow"><FileText className="h-3.5 w-3.5" /> Prepare before you go</p>
              <span className="text-xs font-extrabold text-brand">{completedDocuments}/{guide.documents.length}</span>
            </div>
            <ul className="mt-5 space-y-3">
              {guide.documents.map((document) => {
                const checked = checkedIds.includes(documentKey(document.id))
                return (
                  <li key={document.id}>
                    <button
                      type="button"
                      onClick={() => toggleChecked(documentKey(document.id))}
                      className={`guide-document ${checked ? 'is-complete' : ''}`}
                      aria-pressed={checked}
                    >
                      <span className="guide-document-check">{checked ? <Check className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-extrabold text-ink">{document.label}</span>
                        <span className="mt-1 block text-[11px] leading-relaxed muted">{document.detail}</span>
                        <span className="mt-1 block text-[10px] font-bold uppercase tracking-wide text-brand/65">{document.source}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="surface-soft p-6">
            <p className="eyebrow"><Clock3 className="h-3.5 w-3.5" /> Time breakdown</p>
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-ink/65">
                  <span className="flex items-center gap-2"><Footprints className="h-4 w-4 text-bronze" /> Walking</span>
                  <span>{walkMinutes} min</span>
                </div>
                <div className="guide-progress-track mt-2"><motion.div className="guide-progress-fill !bg-bronze" animate={{ width: `${totalMinutes ? (walkMinutes / totalMinutes) * 100 : 0}%` }} /></div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-ink/65">
                  <span className="flex items-center gap-2"><Users className="h-4 w-4 text-brand" /> Counters</span>
                  <span>{counterMinutes} min</span>
                </div>
                <div className="guide-progress-track mt-2"><motion.div className="guide-progress-fill" animate={{ width: `${totalMinutes ? (counterMinutes / totalMinutes) * 100 : 0}%` }} /></div>
              </div>
              <p className="text-[11px] muted">{QUEUE_PRESETS[queue].note}</p>
            </div>
          </div>

          <div className="spartan-dark greek-border on-dark rounded-2xl p-6 text-white">
            <p className="flex items-center gap-2 text-xs font-extrabold text-gold"><ShieldCheck className="h-4 w-4" /> Good to know</p>
            <ul className="mt-4 space-y-2.5">
              {guide.tips.map((tip) => (
                <li key={tip} className="flex gap-2 text-xs leading-relaxed text-white/65">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/80" /> {tip}
                </li>
              ))}
            </ul>
            {guide.caution && (
              <p className="mt-5 flex gap-2 rounded-xl border border-gold/20 bg-gold/[0.07] p-3 text-[11px] leading-relaxed text-gold/85">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {guide.caution}
              </p>
            )}
            <p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-white/35">Category · {getServiceCategory(serviceId)}</p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Keep moving</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Related guides</h2>
            </div>
            <Link to="/services" className="btn-ghost">See all services <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link key={item.id} to={`/services/${item.id}`} className="surface-soft group block p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/8 text-brand"><BookOpenCheck className="h-4 w-4" /></span>
                <h3 className="mt-4 text-sm font-extrabold leading-snug text-ink group-hover:text-brand">{item.prompt}</h3>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-brand">Open guide <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
