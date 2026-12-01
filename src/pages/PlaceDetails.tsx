import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  Clock3,
  Compass,
  MapPin,
  Navigation,
  Route,
} from 'lucide-react'
import { PlaceArtwork } from '../components/PlaceArtwork'
import { CATEGORY_META } from '../components/categoryMeta'
import { BUILDING_BY_ID } from '../data/campus'
import { NODES } from '../data/graph'
import { findShortestPath } from '../data/pathfinding'
import { revealLeft, revealRight, revealScale, revealViewport } from '../components/scrollMotion'
import { useAppStore } from '../store/useAppStore'
import { useRouteScheduleStatus } from '../store/useRouteScheduleStore'

const formatOfficeFloor = (floor: string) => (floor.startsWith('Inside') ? floor : `${floor} floor`)

export function PlaceDetails() {
  const { id } = useParams<{ id: string }>()
  const savedIds = useAppStore((state) => state.savedIds)
  const toggleSaved = useAppStore((state) => state.toggleSaved)
  const status = useRouteScheduleStatus()
  const building = id ? BUILDING_BY_ID[id] : undefined
  const node = NODES.find((item) => item.building === building?.id)

  const route = useMemo(() => {
    if (!building) return null
    const routeNode = NODES.find((item) => item.building === building.id)
    if (!routeNode) return null
    return findShortestPath('entrance', building.id, status.options)
  }, [building, status.options])

  if (!building) {
    return (
      <div className="page-container flex min-h-[70vh] flex-col items-center justify-center text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand/8 text-brand">
          <Compass className="h-9 w-9" />
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink">Place not found</h1>
        <p className="mt-2 muted">That building is not in the campus network yet.</p>
        <Link to="/discover" className="btn-primary mt-6">Browse all places <ArrowRight className="h-4 w-4" /></Link>
      </div>
    )
  }

  const meta = CATEGORY_META[building.category]
  const Icon = meta.icon
  const saved = savedIds.includes(building.id)
  const totalDistance = route?.distanceMeters ?? 0

  return (
    <div className="page-container pb-20 pt-8">
      <Link to="/discover" className="btn-ghost mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to discover
      </Link>

      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={revealViewport}
        variants={revealScale}
        className="surface overflow-hidden"
      >
        <div className="grid lg:grid-cols-[1fr_1fr]">
          <PlaceArtwork building={building} className="h-64 sm:h-80 lg:h-full lg:min-h-[360px]" />
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <span
              className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider"
              style={{ background: `${meta.accent}16`, color: meta.accent }}
            >
              <Icon className="h-3.5 w-3.5" /> {meta.label}
            </span>
            <h1 className="mt-4 page-title text-ink">
              {building.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed muted">{building.blurb}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="chip"><Building2 className="h-3.5 w-3.5 text-brand" /> {building.code}</span>
              <span className="chip"><MapPin className="h-3.5 w-3.5 text-brand" /> Building #{building.planNumber}</span>
              <span className="chip"><Compass className="h-3.5 w-3.5 text-brand" /> {building.floors} {building.floors === 1 ? 'floor' : 'floors'}</span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => toggleSaved(building.id)} className={saved ? 'btn-secondary' : 'btn-primary'}>
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-brand text-brand' : ''}`} />
                {saved ? 'Saved' : 'Save place'}
              </button>
              <Link to={`/map?destination=${building.id}`} className="btn-secondary">
                <MapPin className="h-4 w-4" /> View on map
              </Link>
              <Link to={`/map?from=entrance&destination=${building.id}`} className="btn-secondary">
                <Navigation className="h-4 w-4" /> Find a path
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-6">
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={revealLeft}
            className="surface p-6 sm:p-8"
          >
            <span className="eyebrow"><Building2 className="h-3.5 w-3.5" /> Place information</span>
            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-ink">About this destination</h2>
            <p className="mt-3 text-sm leading-relaxed muted">{building.blurb}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider muted">Opening hours</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-ink"><Clock3 className="h-4 w-4 text-brand" /> Mon–Fri · 8:00–18:00</p>
              </div>
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider muted">Network node</p>
                <p className="mt-2 text-sm font-bold text-ink">{node?.id ?? 'Unlinked'}</p>
              </div>
            </div>
          </motion.section>

          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={revealLeft}
            className="surface p-6 sm:p-8"
          >
            <span className="eyebrow"><MapPin className="h-3.5 w-3.5" /> Offices & services</span>
            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-ink">What you can find here</h2>
            {building.offices.length ? (
              <div className="mt-5 space-y-3">
                {building.offices.map((office) => (
                  <motion.div
                    key={office.id}
                    initial={{ opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/5 p-4"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-ink">{office.name}</p>
                      <p className="mt-1 text-xs muted">{office.services.join(' · ')}</p>
                    </div>
                    <span className="rounded-full bg-brand/8 px-3 py-1 text-[11px] font-bold text-brand">{formatOfficeFloor(office.floor)}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm muted">This space is open for student use and does not host a service desk.</p>
            )}
          </motion.section>
        </div>

        <div className="space-y-6">
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={revealRight}
            className="surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="eyebrow"><Route className="h-3.5 w-3.5" /> Least-time route</span>
                <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">From the main gate</h2>
              </div>
              {route?.found && (
                <span className="rounded-full bg-brand/8 px-3 py-1.5 text-xs font-extrabold text-brand">
                  {totalDistance}m · {route.minutes} min · {route.steps.length} steps
                </span>
              )}
            </div>
            {route?.found ? (
              <ol className="mt-6 space-y-0">
                {route.steps.map((step, index) => (
                  <motion.li
                    key={`${step.instruction}-${index}`}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.06, duration: 0.45 }}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-extrabold text-white">
                        {index + 1}
                      </span>
                      {index < route.steps.length - 1 && <span className="my-1 w-px flex-1 bg-ink/10" />}
                    </div>
                    <div className="pb-6 pt-1">
                      <p className="text-sm font-bold text-ink">{step.instruction}</p>
                      <p className="mt-1 text-xs muted">≈ {step.distance} meters</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
              ) : (
                <p className="mt-5 text-sm font-semibold text-red-600">
                  {route?.reason ?? 'No walking route is available for this destination yet.'}
                </p>
              )}
            <Link to={`/explore?from=entrance&destination=${building.id}`} className="btn-primary mt-2 w-full">
              Run in pathfinder <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.section>
        </div>
      </div>
    </div>
  )
}
