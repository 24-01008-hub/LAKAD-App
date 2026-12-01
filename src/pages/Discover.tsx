import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { PlaceCard } from '../components/PlaceCard'
import { Parallax } from '../components/Parallax'
import { ScrollReveal } from '../components/ScrollReveal'
import { CATEGORY_META } from '../components/categoryMeta'
import { BUILDINGS, type Category } from '../data/campus'

type Filter = Category | 'all'

export function Discover() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const places = useMemo(() => {
    const term = query.trim().toLowerCase()
    return BUILDINGS.filter((building) => {
      const matchesFilter = filter === 'all' || building.category === filter
      const haystack = [
        building.name,
        building.shortName,
        building.code,
        building.blurb,
        ...building.offices.map((office) => office.name),
      ]
        .join(' ')
        .toLowerCase()
      return matchesFilter && (!term || haystack.includes(term))
    })
  }, [query, filter])

  return (
    <div className="page-container relative overflow-hidden pb-20 pt-12">
      <Parallax distance={80} className="pointer-events-none absolute -right-24 -top-24 h-72 w-72">
        <span className="ambient-orb block h-full w-full" />
      </Parallax>
      <ScrollReveal direction="up" className="relative">
        <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Explore Alangilan</span>
        <h1 className="mt-5 page-title text-ink">
          Discover every corner.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed muted">
          Browse classrooms, hubs, offices, and hangout spots. Save the ones you love and open a place to see its full route.
        </p>
      </ScrollReveal>

      <ScrollReveal direction="scale" delay={0.08} className="surface relative mt-8 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-ink/10 bg-canvas/60 px-4 py-3">
            <Search className="h-5 w-5 shrink-0 text-brand" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, code, office, or service..."
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-ink/35"
              aria-label="Search places"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="btn-ghost" aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-ink/10 px-4 py-3 text-xs font-bold text-ink/50">
            <SlidersHorizontal className="h-4 w-4" />
            {places.length} result{places.length === 1 ? '' : 's'}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setFilter('all')} className={`chip ${filter === 'all' ? 'chip-active' : ''}`}>
            All places
          </button>
          {(Object.keys(CATEGORY_META) as Category[]).map((key) => (
            <button key={key} type="button" onClick={() => setFilter(key)} className={`chip ${filter === key ? 'chip-active' : ''}`}>
              {CATEGORY_META[key].label}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {places.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {places.map((building, index) => <PlaceCard key={building.id} building={building} index={index} />)}
        </div>
      ) : (
        <div className="surface mt-8 flex flex-col items-center px-6 py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/8 text-brand">
            <Search className="h-7 w-7" />
          </span>
          <h2 className="mt-5 text-xl font-extrabold text-ink">No places found</h2>
          <p className="mt-2 max-w-sm text-sm muted">Try a different keyword or switch to another category.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setFilter('all')
            }}
            className="btn-secondary mt-6"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
