import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import type { CampusBuilding } from '../data/campus'
import { useAppStore } from '../store/useAppStore'
import { CATEGORY_META } from './categoryMeta'
import { PlaceArtwork } from './PlaceArtwork'

interface PlaceCardProps {
  building: CampusBuilding
  compact?: boolean
  index?: number
}

export function PlaceCard({ building, compact = false, index = 0 }: PlaceCardProps) {
  const savedIds = useAppStore((state) => state.savedIds)
  const toggleSaved = useAppStore((state) => state.toggleSaved)
  const saved = savedIds.includes(building.id)
  const meta = CATEGORY_META[building.category]

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -6, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 260, damping: 22 }}
      className="surface group relative flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[0_28px_60px_-32px_rgba(155,28,28,0.45)]"
    >
      <Link to={`/places/${building.id}`} className="block" aria-label={`View ${building.name}`}>
        <PlaceArtwork building={building} className={compact ? 'h-32' : 'h-44'} compact={compact} />
      </Link>
      <button
        type="button"
        onClick={() => toggleSaved(building.id)}
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur transition hover:scale-110"
        aria-label={saved ? `Remove ${building.name} from saved` : `Save ${building.name}`}
      >
        <Bookmark className={`h-4 w-4 ${saved ? 'fill-brand text-brand' : ''}`} />
      </button>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <Link to={`/places/${building.id}`} className="text-left">
            <h3 className="text-base font-extrabold tracking-tight text-ink transition group-hover:text-brand">
              {building.shortName}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-ink/40">Building #{building.planNumber} · {building.code}</p>
          </Link>
          <span
            className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
            style={{ color: meta.accent, backgroundColor: `${meta.accent}14` }}
          >
            {meta.label}
          </span>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed muted">{building.blurb}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="flex items-center gap-1.5 text-xs font-semibold muted">
            <MapPin className="h-3.5 w-3.5 text-brand" />
            {building.floors} {building.floors === 1 ? 'level' : 'levels'}
          </span>
          <Link to={`/places/${building.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
            Details <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
