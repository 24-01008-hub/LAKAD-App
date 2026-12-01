import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  MapPin,
  MessageCircle,
  Shield,
  Sparkles,
} from 'lucide-react'
import { BUILDING_BY_ID } from '../data/campus'
import { ScrollItem, ScrollReveal } from '../components/ScrollReveal'

const WORKFLOW = [
  {
    id: 1,
    title: 'Dean of Engineering',
    location: 'AEB Building · 2nd Floor',
    description: 'Submit the venue application and supporting documents for initial review.',
    buildingId: 'aeb',
    icon: Building2,
  },
  {
    id: 2,
    title: 'Department Chair',
    location: 'Department buildings',
    description: 'Confirm schedules and secure the department recommendation.',
    buildingId: 'cet',
    icon: ClipboardCheck,
  },
  {
    id: 3,
    title: 'Second review',
    location: 'AEB Building · 2nd Floor',
    description: 'Return for signatures or requested revisions before final processing.',
    buildingId: 'aeb',
    icon: MessageCircle,
  },
  {
    id: 4,
    title: 'RGO / ROTC Office',
    location: 'RGO Building · 2nd Floor',
    description: 'Complete administrative sign-off and documentation.',
    buildingId: 'rgo',
    icon: Shield,
  },
  {
    id: 5,
    title: 'Final clearance',
    location: 'Student Services Center · Building #6',
    description: 'Pick up the approved paperwork and confirm the venue reservation.',
    buildingId: 'student-services',
    icon: CalendarCheck,
  },
]

const ACTIVITY = [
  { id: 1, title: 'Venue request submitted', detail: 'Sent to Dean of Engineering · 2 hours ago', icon: MessageCircle },
  { id: 2, title: 'Department review completed', detail: 'Preliminary documents approved · Yesterday', icon: Check },
  { id: 3, title: 'RGO processing started', detail: 'Forms stamped by admin · 3 days ago', icon: Shield },
]

export function StudentLeaders() {
  const [openStep, setOpenStep] = useState<number | null>(1)

  return (
    <div className="page-container pb-20 pt-12">
      <ScrollReveal direction="up">
        <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Student leader portal</span>
        <h1 className="mt-5 page-title text-ink">Approvals, without the guesswork.</h1>
        <p className="mt-3 max-w-2xl muted">
          Follow the venue approval workflow and jump straight to the building you need next.
        </p>
      </ScrollReveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <ScrollReveal direction="left" className="surface p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Approval path</p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink">Five steps to clearance</h2>
            </div>
            <span className="chip">Step 1 of 5</span>
          </div>

          <ScrollReveal stagger className="mt-7 space-y-3">
            {WORKFLOW.map((step) => {
              const open = openStep === step.id
              const building = BUILDING_BY_ID[step.buildingId]
              return (
                <ScrollItem key={step.id} direction="scale" className={`rounded-2xl border transition ${open ? 'border-brand/25 bg-brand/[0.04]' : 'border-ink/5 bg-white'}`}>
                  <button
                    type="button"
                    onClick={() => setOpenStep(open ? null : step.id)}
                    className="flex w-full items-center gap-4 p-4 text-left"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-ink">{step.title}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs muted"><MapPin className="h-3.5 w-3.5 text-brand" /> {step.location}</span>
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-canvas text-ink/45">
                      <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                  {open && (
                    <div className="border-t border-ink/5 px-4 py-4 sm:pl-[4.75rem]">
                      <p className="text-sm leading-relaxed muted">{step.description}</p>
                      {building && (
                        <Link to={`/places/${building.id}`} className="btn-secondary mt-4">
                          View {building.shortName} <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  )}
                </ScrollItem>
              )
            })}
          </ScrollReveal>
        </ScrollReveal>

        <div className="space-y-6">
          <ScrollReveal direction="right" className="surface p-6">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">Recent activity</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink">Latest updates</h2>
            <ScrollReveal stagger delay={0.1} className="mt-5 space-y-3">
              {ACTIVITY.map((item) => (
                <ScrollItem key={item.id} direction="up" className="flex gap-3 rounded-xl bg-canvas p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/8 text-brand">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-[11px] muted">{item.detail}</p>
                  </div>
                </ScrollItem>
              ))}
            </ScrollReveal>
          </ScrollReveal>

          <ScrollReveal direction="scale" delay={0.12} className="hero-mesh surface relative overflow-hidden p-6">
            <Clock3 className="h-6 w-6 text-brand" />
            <h3 className="mt-4 text-lg font-extrabold tracking-tight text-ink">Need to move between offices?</h3>
            <p className="mt-2 text-sm muted">Run the pathfinder to see the quickest route from the main gate.</p>
            <Link to="/" className="btn-primary mt-5 w-full">Plan my route <ArrowRight className="h-4 w-4" /></Link>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}
