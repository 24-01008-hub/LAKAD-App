import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Bookmark,
  Compass,
  MapPin,
  Palette,
  Pencil,
  Settings,
  Shield,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useAuthStore } from '../store/useAuthStore'
import { ScrollItem, ScrollReveal } from '../components/ScrollReveal'

const COLLECTIONS = [
  { name: 'Places to visit', count: 4, icon: MapPin, tint: 'bg-brand/8 text-brand' },
  { name: 'Study spots', count: 3, icon: Bookmark, tint: 'bg-indigo-500/10 text-indigo-600' },
  { name: 'Quick errands', count: 2, icon: Compass, tint: 'bg-emerald-500/10 text-emerald-600' },
]

const SETTINGS = [
  { key: 'account', label: 'Account settings', icon: Settings },
  { key: 'appearance', label: 'Appearance', icon: Palette },
  { key: 'privacy', label: 'Privacy', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
]

export function Profile() {
  const savedIds = useAppStore((state) => state.savedIds)
  const user = useAuthStore((state) => state.user)
  const [activeSetting, setActiveSetting] = useState<string | null>(null)

  return (
    <div className="page-container pb-20 pt-12">
      <ScrollReveal direction="up">
        <span className="eyebrow"><UserRound className="h-3.5 w-3.5" /> Student profile</span>
        <h1 className="mt-5 page-title text-ink">Your LAKAD space.</h1>
      </ScrollReveal>

      <ScrollReveal direction="scale" className="surface relative mt-8 overflow-hidden">
        <div className="hero-mesh h-28 sm:h-36" />
        <div className="relative px-6 pb-6 sm:px-10 sm:pb-10">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-brand to-gold text-3xl font-extrabold text-white shadow-xl">
                {user?.initials ?? 'LA'}
              </div>
              <div className="pb-1">
                <h2 className="text-2xl font-extrabold tracking-tight text-ink">{user?.name ?? 'Guest explorer'}</h2>
                <p className="text-sm muted">{user?.email ?? 'Not signed in'} · BatStateU Alangilan</p>
              </div>
            </div>
            <button type="button" onClick={() => setActiveSetting('account')} className="btn-secondary">
              <Pencil className="h-4 w-4" /> Edit profile
            </button>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-relaxed muted">
            Communication student, campus org officer, and frequent explorer of the STEER HUB. Always looking for a new route to class.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal stagger className="relative mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Saved places', value: savedIds.length, icon: Bookmark },
          { label: 'Destinations explored', value: 24, icon: Compass },
          { label: 'Routes planned', value: 38, icon: MapPin },
        ].map((stat) => (
          <ScrollItem key={stat.label} direction="scale" className="surface flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/8 text-brand">
              <stat.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-ink">{stat.value}</p>
              <p className="text-xs font-semibold uppercase tracking-wider muted">{stat.label}</p>
            </div>
          </ScrollItem>
        ))}
      </ScrollReveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <ScrollReveal direction="left" className="surface p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Collections</span>
              <h3 className="mt-3 text-xl font-extrabold tracking-tight text-ink">Your saved lists</h3>
            </div>
            <Link to="/saved" className="btn-ghost">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ScrollReveal stagger delay={0.1} className="mt-6 space-y-3">
            {COLLECTIONS.map((collection) => (
              <ScrollItem
                key={collection.name}
                direction="up"
                className="flex items-center gap-4 rounded-2xl border border-ink/5 p-4 transition hover:border-brand/20 hover:bg-brand/[0.03]"
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${collection.tint}`}>
                  <collection.icon className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-extrabold text-ink">{collection.name}</p>
                  <p className="text-xs muted">{collection.count} places inside</p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink/25" />
              </ScrollItem>
            ))}
          </ScrollReveal>
        </ScrollReveal>

        <ScrollReveal direction="right" className="surface p-6 sm:p-8">
          <span className="eyebrow"><Settings className="h-3.5 w-3.5" /> Preferences</span>
          <h3 className="mt-3 text-xl font-extrabold tracking-tight text-ink">Account controls</h3>
          <ScrollReveal stagger delay={0.1} className="mt-6 space-y-2">
            {SETTINGS.map((setting) => (
              <ScrollItem key={setting.key} direction="up">
                <button
                  type="button"
                  onClick={() => setActiveSetting(setting.key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
                    activeSetting === setting.key ? 'bg-brand/8 text-brand' : 'bg-canvas text-ink/65 hover:bg-brand/5'
                  }`}
                >
                  <setting.icon className="h-4 w-4" />
                  {setting.label}
                </button>
              </ScrollItem>
            ))}
          </ScrollReveal>
          {activeSetting && (
            <p className="mt-4 rounded-xl bg-canvas p-3 text-xs muted">
              {SETTINGS.find((setting) => setting.key === activeSetting)?.label} settings are ready to configure.
            </p>
          )}
        </ScrollReveal>
      </div>
    </div>
  )
}
