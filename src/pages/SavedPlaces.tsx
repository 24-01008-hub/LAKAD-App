import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, Compass, MapPin, Sparkles } from 'lucide-react'
import { PlaceCard } from '../components/PlaceCard'
import { Parallax } from '../components/Parallax'
import { ScrollItem, ScrollReveal } from '../components/ScrollReveal'
import { BUILDING_BY_ID } from '../data/campus'
import { useAppStore } from '../store/useAppStore'

export function SavedPlaces() {
  const savedIds = useAppStore((state) => state.savedIds)
  const places = savedIds.map((id) => BUILDING_BY_ID[id]).filter(Boolean)

  return (
    <div className="page-container relative overflow-hidden pb-20 pt-12">
      <Parallax distance={80} className="pointer-events-none absolute -right-24 -top-24 h-72 w-72">
        <span className="ambient-orb block h-full w-full" />
      </Parallax>
      <ScrollReveal direction="up" className="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="eyebrow"><Bookmark className="h-3.5 w-3.5" /> Your collection</span>
          <h1 className="mt-5 page-title text-ink">Saved places</h1>
          <p className="mt-3 max-w-xl muted">
            Keep the spots you visit most within reach. Tap the bookmark on any place to add or remove it.
          </p>
        </div>
        <Link to="/discover" className="btn-primary">
          Find more places <ArrowRight className="h-4 w-4" />
        </Link>
      </ScrollReveal>

      <ScrollReveal stagger className="relative mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Saved destinations', value: places.length, icon: Bookmark, tint: 'bg-brand/8 text-brand' },
          { label: 'With service desks', value: places.filter((place) => place.offices.length > 0).length, icon: MapPin, tint: 'bg-indigo-500/10 text-indigo-600' },
          { label: 'Ready to explore', value: places.filter((place) => place.offices.length === 0).length, icon: Compass, tint: 'bg-emerald-500/10 text-emerald-600' },
        ].map((stat) => (
          <ScrollItem key={stat.label} direction="scale" className="surface flex items-center gap-4 p-5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.tint}`}>
              <stat.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-ink">{stat.value}</p>
              <p className="text-xs font-semibold uppercase tracking-wider muted">{stat.label}</p>
            </div>
          </ScrollItem>
        ))}
      </ScrollReveal>

      {places.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {places.map((building, index) => <PlaceCard key={building.id} building={building} index={index} />)}
        </div>
      ) : (
        <div className="surface mt-8 flex flex-col items-center px-6 py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand/8 text-brand">
            <Sparkles className="h-9 w-9" />
          </span>
          <h2 className="mt-6 text-2xl font-extrabold text-ink">Nothing saved yet</h2>
          <p className="mt-2 max-w-sm text-sm muted">Browse the campus and bookmark the places you want quick access to.</p>
          <Link to="/discover" className="btn-primary mt-6">Start discovering <ArrowRight className="h-4 w-4" /></Link>
        </div>
      )}
    </div>
  )
}
