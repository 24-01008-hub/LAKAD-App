import { Link, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Github } from 'lucide-react'
import { BUILDINGS } from '../data/campus'
import { BrandMark } from './BrandMark'
import { NavigationBar } from './NavigationBar'
import { PageMotion } from './PageMotion'

const FOOTER_LINKS = [
  { label: 'Pathfinder', to: '/explore' },
  { label: 'Discover', to: '/discover' },
  { label: 'Map', to: '/map' },
  { label: 'Services', to: '/services' },
  { label: 'Saved', to: '/saved' },
  { label: 'Leader Portal', to: '/leader' },
  { label: 'About', to: '/about' },
]

export function Layout() {
  const location = useLocation()

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <NavigationBar />
      <main className="relative flex-1 pt-[72px]">
        <div aria-hidden="true" className="app-atmosphere" />
        <div className="relative z-10">
          <AnimatePresence mode="wait" initial={false}>
            <PageMotion key={location.pathname} className="min-h-[70vh]">
              <Outlet />
            </PageMotion>
          </AnimatePresence>
        </div>
      </main>
      <footer className="spartan-dark greek-border on-dark relative overflow-hidden text-white">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.3, 0.18] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-brand/30 blur-3xl"
        />
        <div className="page-container relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandMark variant="footer" interactive={false} />
              <span className="display-font text-xl font-extrabold tracking-[-0.04em]">
                LAKAD<span className="text-gold">.</span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              A least-time pathfinder for BatStateU Alangilan. Compare route modes, add a via stop, and walk around today's campus closures.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-gold/85">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Closure-aware routing
            </div>
            <motion.a
              whileHover={{ x: 4 }}
              href="https://bstu.edu.ph"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-gold hover:underline"
            >
              BatStateU Alangilan <ArrowUpRight className="h-4 w-4" />
            </motion.a>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold/50">Navigate</p>
            <ul className="mt-5 space-y-3">
              {FOOTER_LINKS.map((link, index) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 4 }}
                >
                  <Link to={link.to} className="link-underline text-sm text-white/65 transition hover:text-gold">{link.label}</Link>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold/50">Built for students</p>
            <div className="mt-5 space-y-3 text-sm text-white/65">
              <p>{BUILDINGS.length} numbered destinations</p>
              <p>Step-by-step path results</p>
              <p>Saved places & collections</p>
            </div>
            <a href="https://github.com/anomalyco/opencode" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white">
              <Github className="h-4 w-4" /> Open source tooling
            </a>
          </div>
        </div>

        <div className="page-container relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-5 text-xs text-white/50">
          <span>© {new Date().getFullYear()} LAKAD Pathfinding. Made for BatStateU.</span>
          <span className="flex items-center gap-2">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-gold" />
            Solve the route. Walk smarter.
          </span>
        </div>
      </footer>
    </div>
  )
}
