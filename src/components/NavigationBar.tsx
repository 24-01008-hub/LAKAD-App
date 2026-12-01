import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { useAuthStore } from '../store/useAuthStore'

const NAV_LINKS = [
  { to: '/explore', label: 'Pathfinder', end: true },
  { to: '/discover', label: 'Discover', end: false },
  { to: '/map', label: 'Map', end: false },
  { to: '/services', label: 'Services', end: false },
  { to: '/saved', label: 'Saved', end: false },
  { to: '/leader', label: 'Leader Portal', end: false },
  { to: '/about', label: 'About', end: false },
]

export function NavigationBar() {
  const user = useAuthStore((state) => state.user)
  const signOut = useAuthStore((state) => state.signOut)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <motion.header
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 170, damping: 20 }}
      className="nav-shell fixed inset-x-0 top-0 z-50"
    >
      <nav className="page-container flex h-[72px] items-center justify-between gap-4">
        <Link to="/explore" className="group flex items-center gap-2.5">
          <BrandMark variant="nav" interactive={false} />
          <span className="display-font text-xl font-extrabold tracking-[-0.04em] text-ink transition group-hover:text-brand">
            LAKAD<span className="text-gold">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `relative rounded-lg px-3 py-2 text-[13px] font-bold transition ${
                  isActive ? 'nav-link-active text-brand' : 'text-ink/55 hover:bg-ink/[0.04] hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <motion.span
                  className="relative inline-block"
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.img
                        src="/lakad-logo.jpg"
                        alt=""
                        aria-hidden="true"
                        initial={{ scale: 0, rotate: -140, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={{ scale: 0, rotate: 140, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                        className="mr-1.5 inline-block h-4 w-4 align-[-3px] rounded-full border border-gold/50 object-cover shadow-sm"
                      />
                    )}
                  </AnimatePresence>
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-brand to-gold"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </motion.span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <motion.div whileHover={{ y: -2 }}>
            <Link to="/admin" className="btn-ghost" title="Admin dashboard">
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          </motion.div>
          {user ? (
            <>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 py-1 pl-1 pr-3 text-xs font-extrabold text-ink shadow-sm"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-gold text-[11px] text-white">
                    {user.initials}
                  </span>
                  <span className="hidden xl:inline">{user.name.split(' ')[0]}</span>
                </Link>
              </motion.div>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={signOut}
                className="btn-ghost"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </motion.button>
            </>
          ) : (
            <>
              <motion.div whileHover={{ y: -2 }}>
                <Link to="/login" className="btn-secondary">Sign in</Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link to="/signup" className="btn-primary spartan-cta">
                  Get started <ArrowUpRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-white text-ink lg:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={menuOpen ? 'close' : 'open'}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </nav>

      <motion.div
        style={{ scaleX }}
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-brand via-gold to-brand"
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink/5 bg-white px-4 shadow-xl lg:hidden"
          >
            <div className="page-container grid grid-cols-2 gap-2 py-4">
              {NAV_LINKS.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.025, x: 3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold ${
                        isActive ? 'bg-brand/10 text-brand' : 'bg-canvas text-ink/70'
                      }`
                    }
                  >
                    {link.label}
                    <ArrowUpRight className="h-4 w-4 opacity-50" />
                  </NavLink>
                </motion.div>
              ))}
              <Link to="/profile" className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm font-bold text-ink/70">
                Profile <ArrowUpRight className="h-4 w-4 opacity-50" />
              </Link>
              <Link to="/admin" className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm font-bold text-ink/70">
                <span className="flex items-center gap-2"><LayoutDashboard className="h-4 w-4" /> Admin</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </Link>
            </div>
            <div className="page-container grid grid-cols-2 gap-2 pb-4">
              {user ? (
                <>
                  <Link to="/profile" className="btn-secondary">Signed in as {user.name.split(' ')[0]}</Link>
                  <button type="button" onClick={signOut} className="btn-primary">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">Sign in</Link>
                  <Link to="/signup" className="btn-primary">Get started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
