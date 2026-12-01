import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Plus,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'
import { BUILDINGS } from '../data/campus'
import { DAY_SHORT } from '../data/schedule'
import { EDGES, edgeKey, edgeLabel, isAccessibleEdge } from '../data/graph'
import { findShortestPath, nodeLabel } from '../data/pathfinding'
import { useRouteScheduleStatus, useRouteScheduleStore } from '../store/useRouteScheduleStore'
import { BrandMark } from '../components/BrandMark'
import { ScrollItem, ScrollReveal } from '../components/ScrollReveal'

const KPI = [
  { label: 'Total users', value: '2,847', change: '+12%', icon: Users, tint: 'bg-brand/8 text-brand' },
  { label: 'Active this week', value: '1,234', change: '+8%', icon: Activity, tint: 'bg-indigo-500/10 text-indigo-600' },
  { label: 'Walkways watched', value: `${EDGES.length}`, change: 'live', icon: Route, tint: 'bg-emerald-500/10 text-emerald-600' },
  { label: 'Routes planned', value: '3,121', change: '+15%', icon: MapPin, tint: 'bg-amber-500/10 text-amber-600' },
]

const ACTIVITY = [
  { id: 1, action: 'Route planned to AEB Building', user: 'j.smith@batstateu.edu.ph', time: '2 hours ago' },
  { id: 2, action: 'Waiting Lounge added to network', user: 'admin@batstateu.edu.ph', time: '4 hours ago' },
  { id: 3, action: 'Profile updated', user: 'alex.reyes@batstateu.edu.ph', time: '6 hours ago' },
  { id: 4, action: 'Venue approval processed', user: 'j.doe@batstateu.edu.ph', time: 'Yesterday' },
]

function ToggleChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" onClick={onClick} className={`chip ${active ? 'chip-active' : ''}`}>
      {children}
    </button>
  )
}

export function Admin() {
  const schedule = useRouteScheduleStore()
  const status = useRouteScheduleStatus()
  const [holidayDate, setHolidayDate] = useState('')
  const [draftEdge, setDraftEdge] = useState(edgeKey(EDGES[0].a, EDGES[0].b))
  const [draftReason, setDraftReason] = useState('Under maintenance')
  const [draftDays, setDraftDays] = useState<number[]>([])
  const [previewStart, setPreviewStart] = useState('entrance')
  const [previewGoal, setPreviewGoal] = useState('cet')

  const preview = useMemo(
    () => findShortestPath(previewStart, previewGoal, status.options),
    [previewStart, previewGoal, status.options],
  )
  const choices = useMemo(
    () => BUILDINGS.map((building) => ({ id: building.id, label: nodeLabel(building.id) })),
    [],
  )
  const activeClosureReasons = new Map(
    status.closedEdgeRules.map((rule) => [rule.edgeKey, rule.reason]),
  )

  const toggleDraftDay = (day: number) => {
    setDraftDays((current) =>
      current.includes(day) ? current.filter((value) => value !== day) : [...current, day].sort(),
    )
  }

  const submitClosure = () => {
    if (!draftDays.length) return
    schedule.addClosure({
      edgeKey: draftEdge,
      reason: draftReason.trim() || 'Unavailable',
      days: draftDays,
    })
  }

  return (
    <div className="page-container pb-20 pt-12">
      <ScrollReveal direction="scale" className="spartan-dark greek-border on-dark relative overflow-hidden rounded-[1.75rem] px-6 py-10 sm:px-10">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.1]" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="flex items-start gap-4">
            <BrandMark variant="hero" size={56} interactive={false} className="shadow-lg shadow-brand/30" />
            <div>
              <span className="eyebrow eyebrow-gold"><Sparkles className="h-3.5 w-3.5" /> Route operations</span>
              <h1 className="page-title mt-4 text-white">
                Control the <span className="gold-text">shortest path.</span>
              </h1>
              <p className="mt-3 text-sm text-white/60">
                Manage campus availability, closed walkways, and step-free routing for {status.dayName}, {status.dateKey}.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip border-white/15 bg-white/5 text-white/80">
              <Clock3 className="h-3.5 w-3.5" /> {status.dayName}
            </span>
            <span className={`chip ${status.campusClosed ? 'border-red-300 bg-red-50 text-red-700' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}`}>
              {status.campusClosed ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {status.campusClosed ? 'Navigation closed' : 'Navigation open'}
            </span>
          </div>
        </div>
      </ScrollReveal>

      {status.campusClosed && (
        <ScrollReveal direction="scale" className="notice notice-danger mt-6 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-extrabold text-red-800">Campus navigation is closed today</p>
              <p className="mt-1 text-xs leading-relaxed text-red-700">
                {status.reasons.filter((reason) => !reason.startsWith('Closed walkway:')).join(' · ')}
              </p>
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal stagger className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI.map((item) => (
          <ScrollItem key={item.label} direction="scale" className="surface marble-surface greek-border p-5">
            <div className="flex items-center justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tint}`}>
                <item.icon className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-600">
                {item.change}
              </span>
            </div>
            <p className="mt-5 text-3xl font-extrabold tracking-tight text-ink">{item.value}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider muted">{item.label}</p>
          </ScrollItem>
        ))}
      </ScrollReveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ScrollReveal direction="left" className="surface marble-surface greek-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Campus availability</p>
              <h2 className="display-font mt-1 text-xl font-extrabold tracking-tight text-ink">When can students navigate?</h2>
            </div>
            <ShieldCheck className="h-5 w-5 text-ink/25" />
          </div>

          <button
            type="button"
            onClick={schedule.toggleCampusClosed}
            className={`mt-6 flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
              schedule.campusClosed ? 'border-red-300 bg-red-50' : 'border-emerald-300 bg-emerald-50'
            }`}
          >
            <span>
              <span className="block text-sm font-extrabold text-ink">Close campus / no office hours today</span>
              <span className="mt-1 block text-xs muted">Overrides all routes until turned off.</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${schedule.campusClosed ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
              {schedule.campusClosed ? 'CLOSED' : 'OPEN'}
            </span>
          </button>

          <div className="mt-6">
            <p className="text-xs font-extrabold uppercase tracking-wider muted">Closed days of the week</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DAY_SHORT.map((label, day) => (
                <ToggleChip
                  key={label}
                  active={schedule.closedDays.includes(day)}
                  onClick={() => schedule.toggleClosedDay(day)}
                >
                  {label}
                </ToggleChip>
              ))}
            </div>
            <p className="mt-2 text-[11px] muted">
              All days start open. Closures apply only after an admin toggles a day.
            </p>
          </div>

          <div className="mt-6">
            <p className="text-xs font-extrabold uppercase tracking-wider muted">Holiday dates</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="date"
                value={holidayDate}
                onChange={(event) => setHolidayDate(event.target.value)}
                className="field min-w-44 flex-1 py-2.5 text-sm"
                aria-label="Holiday date"
              />
              <button
                type="button"
                onClick={() => {
                  if (holidayDate) {
                    schedule.addHoliday(holidayDate)
                    setHolidayDate('')
                  }
                }}
                disabled={!holidayDate}
                className="btn-primary px-4 py-2.5 text-sm disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {schedule.holidays.length === 0 && <span className="text-xs muted">No holidays scheduled.</span>}
              {schedule.holidays.map((date) => (
                <button
                  key={date}
                  type="button"
                  onClick={() => schedule.removeHoliday(date)}
                  className="chip"
                  title="Remove holiday"
                >
                  <CalendarDays className="h-3.5 w-3.5" /> {date} <Trash2 className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => schedule.setAccessibleOnly(!schedule.accessibleOnly)}
            className="mt-6 flex w-full items-center justify-between rounded-2xl border border-canvas bg-canvas/60 p-4 text-left"
          >
            <span className="flex items-center gap-3">
              <Accessibility className="h-5 w-5 text-brand" />
              <span>
                <span className="block text-sm font-extrabold text-ink">Require step-free routes</span>
                <span className="mt-1 block text-xs muted">Avoids stairs and non-accessible walkways.</span>
              </span>
            </span>
            <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${schedule.accessibleOnly ? 'bg-brand text-white' : 'bg-white text-ink'}`}>
              {schedule.accessibleOnly ? 'ON' : 'OFF'}
            </span>
          </button>
        </ScrollReveal>

        <ScrollReveal direction="right" className="surface marble-surface greek-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Walkway closures</p>
              <h2 className="display-font mt-1 text-xl font-extrabold tracking-tight text-ink">Block specific segments</h2>
            </div>
            <Route className="h-5 w-5 text-ink/25" />
          </div>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-wider muted">Walkway</span>
              <select value={draftEdge} onChange={(event) => setDraftEdge(event.target.value)} className="field mt-2 w-full py-2.5 text-sm">
                {EDGES.map((edge) => (
                  <option key={edgeKey(edge.a, edge.b)} value={edgeKey(edge.a, edge.b)}>
                    {edgeLabel(edge)}{isAccessibleEdge(edge) ? '' : ' (steps)'}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-wider muted">Reason</span>
              <input
                value={draftReason}
                onChange={(event) => setDraftReason(event.target.value)}
                className="field mt-2 w-full py-2.5 text-sm"
                placeholder="e.g. Under maintenance"
              />
            </label>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider muted">Apply on</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DAY_SHORT.map((label, day) => (
                  <ToggleChip key={label} active={draftDays.includes(day)} onClick={() => toggleDraftDay(day)}>
                    {label}
                  </ToggleChip>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={submitClosure}
              disabled={!draftDays.length}
              className="btn-primary w-full py-2.5 text-sm disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add closure rule
            </button>
          </div>

          <div className="mt-6 border-t border-canvas pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider muted">Saved rules</p>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {schedule.closures.length === 0 && <p className="text-xs muted">No closure rules yet.</p>}
              {schedule.closures.map((rule) => {
                const label = EDGES.find((edge) => edgeKey(edge.a, edge.b) === rule.edgeKey)
                return (
                  <div key={rule.id} className="rounded-xl bg-canvas p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">{label ? edgeLabel(label) : rule.edgeKey}</p>
                        <p className="mt-0.5 text-[11px] muted">
                          {rule.reason} · {rule.days.map((day) => DAY_SHORT[day]).join(', ') || 'never'}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => schedule.toggleClosure(rule.id)}
                          className={`rounded-lg px-2 py-1 text-[10px] font-extrabold ${rule.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-ink/50'}`}
                        >
                          {rule.enabled ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => schedule.removeClosure(rule.id)}
                          className="rounded-lg p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-600"
                          title="Delete rule"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>

      <ScrollReveal direction="scale" className="surface marble-surface greek-border mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Live check</p>
            <h2 className="display-font mt-1 text-xl font-extrabold tracking-tight text-ink">Test the active pathfinder rules</h2>
          </div>
          <button type="button" onClick={schedule.resetSchedule} className="btn-secondary px-4 py-2.5 text-sm">
            <RefreshCw className="h-4 w-4" /> Reset defaults
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <select value={previewStart} onChange={(event) => setPreviewStart(event.target.value)} className="field py-3 text-sm">
            {choices.map((choice) => <option key={choice.id} value={choice.id}>From: {choice.label}</option>)}
          </select>
          <select value={previewGoal} onChange={(event) => setPreviewGoal(event.target.value)} className="field py-3 text-sm">
            {choices.map((choice) => <option key={choice.id} value={choice.id}>To: {choice.label}</option>)}
          </select>
          <span className={`chip justify-center px-4 ${preview.found ? 'chip-active' : 'border-red-300 bg-red-50 text-red-700'}`}>
            {preview.found ? `${preview.minutes} min · ${preview.distanceMeters} m` : 'No route'}
          </span>
        </div>

        {preview.found ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {preview.path.map((node, index) => (
              <span key={`${node}-${index}`} className="flex items-center gap-2">
                <span className="rounded-lg bg-canvas px-2.5 py-1 text-xs font-bold text-ink">{nodeLabel(node)}</span>
                {index < preview.path.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-brand" />}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm font-semibold text-red-600">{preview.reason}</p>
        )}

        <Link to="/explore" className="btn-primary mt-6 w-full sm:w-auto">
          Open student pathfinder <ArrowRight className="h-4 w-4" />
        </Link>
      </ScrollReveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <ScrollReveal direction="left" className="surface marble-surface greek-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Network status</p>
              <h2 className="display-font mt-1 text-xl font-extrabold tracking-tight text-ink">Walkways today</h2>
            </div>
            <MapPin className="h-5 w-5 text-ink/25" />
          </div>
          <div className="mt-6 max-h-96 space-y-2 overflow-auto pr-1">
            {EDGES.map((edge) => {
              const key = edgeKey(edge.a, edge.b)
              const reason = activeClosureReasons.get(key)
              return (
                <div key={key} className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{edgeLabel(edge)}</p>
                    <p className="text-[11px] muted">
                      {isAccessibleEdge(edge) ? 'Step-free' : 'Has steps'} · {reason ?? 'Open'}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${reason ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {reason ? 'CLOSED' : 'OPEN'}
                  </span>
                </div>
              )
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal direction="right" className="surface marble-surface greek-border p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Live feed</p>
              <h2 className="display-font mt-1 text-xl font-extrabold tracking-tight text-ink">Recent activity</h2>
            </div>
            <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-6 space-y-3">
            {ACTIVITY.map((item) => (
              <div key={item.id} className="rounded-xl bg-canvas p-4">
                <p className="text-sm font-bold text-ink">{item.action}</p>
                <p className="mt-1 text-xs muted">{item.time} · {item.user}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <ScrollReveal direction="scale" className="spartan-dark greek-border on-dark relative mt-6 overflow-hidden rounded-[1.5rem] px-6 py-10 sm:px-8">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.1]" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <BrandMark variant="nav" size={48} interactive={false} />
            <div>
              <p className="display-font text-base font-extrabold text-white">Route network is connected</p>
              <p className="text-xs text-white/60">All {BUILDINGS.length} destinations remain reachable when walkways are open.</p>
            </div>
          </div>
          <Link to="/explore" className="btn-primary spartan-cta">Open pathfinder <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </ScrollReveal>
    </div>
  )
}
