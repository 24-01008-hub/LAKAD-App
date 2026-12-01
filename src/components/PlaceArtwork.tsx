import type { CampusBuilding } from '../data/campus'
import { CATEGORY_META } from './categoryMeta'

interface PlaceArtworkProps {
  building: CampusBuilding
  className?: string
  compact?: boolean
}

export function PlaceArtwork({ building, className = '', compact = false }: PlaceArtworkProps) {
  const meta = CATEGORY_META[building.category]
  const Icon = meta.icon

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: meta.gradient }}
      aria-hidden="true"
    >
      <div className="grid-lines absolute inset-0 opacity-70" />
      <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-[18px] border-white/15" />
      <div className="absolute -bottom-14 -left-10 h-40 w-40 rounded-full border-[14px] border-white/10" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon
          className={`${compact ? 'h-12 w-12' : 'h-20 w-20'} rotate-[-8deg] text-white/85 drop-shadow-lg`}
          strokeWidth={1.4}
        />
      </div>
      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-extrabold tracking-[0.12em] text-white backdrop-blur-md">
        <span className="rounded bg-white/25 px-1.5 py-0.5">#{building.planNumber}</span>
        {building.code}
      </div>
      {!compact && (
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
            {meta.label}
          </span>
          <span className="rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold backdrop-blur-md">
            {building.floors} {building.floors === 1 ? 'floor' : 'floors'}
          </span>
        </div>
      )}
    </div>
  )
}
