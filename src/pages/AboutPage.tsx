import { Link } from 'react-router-dom'
import { motion, type Variants } from 'framer-motion'
import {
  ArrowRight,
  Compass,
  GraduationCap,
  GitBranch,
  MapPin,
  Route,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react'
import { BUILDINGS } from '../data/campus'
import { BrandMark } from '../components/BrandMark'
import { Parallax } from '../components/Parallax'

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export function AboutPage() {
  return (
    <div className="pb-20 pt-8">
      <section className="spartan-dark greek-border on-dark relative mx-4 overflow-hidden rounded-[2rem] px-6 py-16 sm:mx-6 sm:px-12 sm:py-20 lg:mx-auto lg:max-w-[1232px]">
        <Parallax distance={70} className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}
            className="h-full w-full rounded-full border border-dashed border-gold/[0.08]"
          />
        </Parallax>
        <motion.div initial="hidden" animate="visible" variants={stagger} className="relative max-w-3xl">
          <motion.span variants={rise} className="eyebrow eyebrow-gold"><Sparkles className="h-3.5 w-3.5" /> About LAKAD</motion.span>
          <motion.h1 variants={rise} className="page-title mt-7 text-white">
            Discipline in every <span className="gold-text">direction.</span>
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
            LAKAD is a least-time campus pathfinder for BatStateU Alangilan. It turns walkways into a weighted network, then solves the fastest valid route from any start to any destination.
          </motion.p>
          <motion.div variants={rise} className="mt-9 flex flex-wrap gap-3">
            <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
              <Link to="/" className="btn-primary spartan-cta">Open the pathfinder <ArrowRight className="h-4 w-4" /></Link>
            </motion.div>
            <motion.div whileHover={{ y: -3 }}>
              <Link to="/leader" className="btn-secondary border-gold/25 bg-white/5 text-white hover:bg-white/10">Leader portal</Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <div className="page-container">
        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { value: `${BUILDINGS.length}+`, label: 'Network destinations', icon: MapPin },
            { value: '1', label: 'Clear route planner', icon: Route },
            { value: '4.8', label: 'Average experience rating', icon: Target },
          ].map((stat) => (
            <motion.div key={stat.label} variants={rise} whileHover={{ y: -5 }} className="surface marble-surface greek-border flex items-center gap-4 p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/8 text-brand">
                <stat.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="display-font text-2xl font-extrabold tracking-tight text-ink">{stat.value}</p>
                <p className="text-xs font-semibold uppercase tracking-wider muted">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <section className="mt-14 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <span className="eyebrow"><Compass className="h-3.5 w-3.5" /> Our mission</span>
            <h2 className="display-font section-title mt-4">Campus navigation should feel effortless.</h2>
            <p className="mt-4 leading-relaxed muted">
              We designed LAKAD around the question students actually ask: What is the fastest way there right now?
            </p>
            <p className="mt-4 leading-relaxed muted">
              Every stop is a node in a weighted graph. Pick a start and an end, and the pathfinder returns the least-time route, its walking distance, and the stops it explored.
            </p>
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 space-y-3">
              {[
                { icon: GraduationCap, title: 'Student focused', text: 'Built around real walking conditions.' },
                { icon: MapPin, title: 'Live closures', text: 'Holidays and blocked links change results.' },
                { icon: Route, title: 'Explainable routes', text: 'See each step from start to finish.' },
              ].map((item) => (
                <motion.div key={item.title} variants={rise} whileHover={{ x: 5 }} className="surface-soft flex items-center gap-4 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand"><item.icon className="h-5 w-5" /></span>
                  <div>
                    <p className="text-sm font-extrabold text-ink">{item.title}</p>
                    <p className="text-xs muted">{item.text}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="surface marble-surface greek-border relative overflow-hidden p-6 sm:p-8"
          >
            <div className="relative flex items-center gap-3">
              <BrandMark variant="nav" size={44} interactive={false} />
              <span className="eyebrow relative"><GitBranch className="h-3.5 w-3.5" /> Under the hood</span>
            </div>
            <h2 className="display-font section-title relative mt-4 text-3xl">A graph, not a guess.</h2>
            <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="relative mt-6 space-y-3">
              {[
                { label: 'Nodes', text: 'Entrances, walkway stops, lounges, and buildings.' },
                { label: 'Edges', text: 'Connections with nonnegative walking-time costs.' },
                { label: 'Route', text: 'Finds the least-time path around closures and non-accessible links.' },
              ].map((item, index) => (
                <motion.div key={item.label} variants={rise} className="metric-tile flex items-start gap-4 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-extrabold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-ink">{item.label}</p>
                    <p className="mt-1 text-xs leading-relaxed muted">{item.text}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="relative mt-6">
              <Link to="/" className="btn-primary spartan-cta w-full">Try the pathfinder <ArrowRight className="h-4 w-4" /></Link>
            </motion.div>
          </motion.div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="spartan-dark greek-border on-dark relative mt-16 overflow-hidden rounded-[2rem] px-6 py-10 text-white sm:px-12"
        >
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.1]" />
          <div className="relative flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div>
                <span className="eyebrow eyebrow-gold"><Swords className="h-3.5 w-3.5" /> Built with intent</span>
                <h2 className="display-font mt-3 text-2xl font-extrabold sm:text-3xl">Strong foundations. Clear outcomes.</h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">
                  The interface is simple on purpose. The route behind it is clear, measurable, and ready to explain.
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}
