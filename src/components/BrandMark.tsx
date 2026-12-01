import { type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Bookmark,
  BookOpenCheck,
  Building2,
  Compass,
  LayoutDashboard,
  Landmark,
  LogIn,
  MapPinned,
  Route as RouteIcon,
  Shield,
  Sparkles,
  UserPlus,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface BrandTheme {
  id: string
  label: string
  Icon: LucideIcon
  accent: string
  halo: string
  tilt: number
}

const BRAND_THEMES: BrandTheme[] = [
  { id: 'explore', label: 'Pathfinder', Icon: RouteIcon, accent: '#9b1c1c', halo: 'rgba(155,28,28,0.22)', tilt: -12 },
  { id: 'discover', label: 'Discover', Icon: Compass, accent: '#a96a1f', halo: 'rgba(229,169,58,0.24)', tilt: 10 },
  { id: 'map', label: 'Campus map', Icon: MapPinned, accent: '#0f766e', halo: 'rgba(20,184,166,0.2)', tilt: -8 },
  { id: 'services', label: 'Services', Icon: BookOpenCheck, accent: '#92400e', halo: 'rgba(180,83,9,0.22)', tilt: 8 },
  { id: 'saved', label: 'Saved places', Icon: Bookmark, accent: '#be123c', halo: 'rgba(190,18,60,0.2)', tilt: -10 },
  { id: 'leader', label: 'Leader portal', Icon: Shield, accent: '#4338ca', halo: 'rgba(99,102,241,0.2)', tilt: 12 },
  { id: 'about', label: 'About LAKAD', Icon: Landmark, accent: '#52525b', halo: 'rgba(113,113,122,0.2)', tilt: -6 },
  { id: 'admin', label: 'Admin', Icon: LayoutDashboard, accent: '#6f1010', halo: 'rgba(111,16,16,0.24)', tilt: 9 },
  { id: 'profile', label: 'Profile', Icon: UserRound, accent: '#7c2d12', halo: 'rgba(180,83,9,0.2)', tilt: -9 },
  { id: 'signup', label: 'Create account', Icon: UserPlus, accent: '#166534', halo: 'rgba(34,197,94,0.18)', tilt: 8 },
  { id: 'login', label: 'Sign in', Icon: LogIn, accent: '#9b1c1c', halo: 'rgba(155,28,28,0.22)', tilt: -11 },
]

const FALLBACK_THEME: BrandTheme = BRAND_THEMES[0]

export function getBrandTheme(pathname: string): BrandTheme {
  if (pathname.startsWith('/explore')) return BRAND_THEMES[0]
  if (pathname.startsWith('/discover')) return BRAND_THEMES[1]
  if (pathname.startsWith('/map')) return BRAND_THEMES[2]
  if (pathname.startsWith('/services')) return BRAND_THEMES[3]
  if (pathname.startsWith('/saved')) return BRAND_THEMES[4]
  if (pathname.startsWith('/leader')) return BRAND_THEMES[5]
  if (pathname.startsWith('/about')) return BRAND_THEMES[6]
  if (pathname.startsWith('/admin')) return BRAND_THEMES[7]
  if (pathname.startsWith('/profile')) return BRAND_THEMES[8]
  if (pathname.startsWith('/signup')) return BRAND_THEMES[9]
  if (pathname.startsWith('/places')) {
    return { ...FALLBACK_THEME, id: 'places', label: 'Place details', Icon: Building2, accent: '#334155', halo: 'rgba(51,65,85,0.2)', tilt: 7 }
  }
  if (pathname.startsWith('/login') || pathname === '/') return BRAND_THEMES[10]
  return FALLBACK_THEME
}

export function BrandIcon({ pathname, className = 'h-3.5 w-3.5' }: { pathname: string; className?: string }) {
  const theme = getBrandTheme(pathname)
  return <theme.Icon className={className} />
}

type BrandMarkVariant = 'nav' | 'footer' | 'hero' | 'watermark'

interface BrandMarkProps {
  variant?: BrandMarkVariant
  size?: number
  className?: string
  interactive?: boolean
}

const VARIANT_SIZE: Record<BrandMarkVariant, number> = {
  nav: 40,
  footer: 44,
  hero: 64,
  watermark: 260,
}

export function BrandMark({ variant = 'nav', size, className = '', interactive = true }: BrandMarkProps) {
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const theme = getBrandTheme(location.pathname)
  const dimension = size ?? VARIANT_SIZE[variant]
  const style = {
    width: dimension,
    height: dimension,
    '--brand-accent': theme.accent,
    '--brand-halo': theme.halo,
  } as CSSProperties

  const mark = (
    <motion.span
      className={`brand-mark brand-mark-${variant} ${className}`}
      style={style}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.78 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 210, damping: 18 }}
      whileHover={interactive && !reduceMotion ? { scale: 1.06, rotate: -4 } : undefined}
      aria-label={`LAKAD logo · ${theme.label}`}
      role="img"
    >
      <motion.span
        className="brand-mark-ring brand-mark-ring-outer"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
      />
      <motion.span
        className="brand-mark-ring brand-mark-ring-inner"
        animate={reduceMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      />
      <motion.img
        src="/lakad-logo.jpg"
        alt=""
        draggable={false}
        animate={reduceMotion ? undefined : { rotate: [0, theme.tilt, 0], y: [0, -2, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="brand-mark-logo"
      />
      {variant !== 'watermark' && (
        <>
          <motion.span
            key={theme.id}
            className="brand-mark-badge"
            initial={reduceMotion ? false : { scale: 0, rotate: -120, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
          >
            <theme.Icon className="h-3 w-3" />
          </motion.span>
          {[0, 1, 2].map((spark) => (
            <motion.span
              key={spark}
              className="brand-mark-spark"
              style={{ '--spark-angle': `${spark * 120}deg` } as CSSProperties}
              animate={reduceMotion ? undefined : { opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: spark * 0.55, ease: 'easeInOut' }}
            />
          ))}
        </>
      )}
      {!reduceMotion && <Sparkles className="brand-mark-glint" aria-hidden="true" />}
    </motion.span>
  )

  if (!interactive) return mark

  return (
    <Link to="/explore" className="brand-mark-link" aria-label="LAKAD home">
      {mark}
    </Link>
  )
}
