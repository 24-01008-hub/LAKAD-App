import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Route } from 'lucide-react'

export function NotFound() {
  return (
    <div className="page-container flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div className="hero-mesh relative flex h-40 w-40 items-center justify-center rounded-[2.5rem] border border-ink/5">
        <span className="text-7xl font-extrabold tracking-[-0.08em] text-brand">404</span>
        <Route className="absolute -right-4 -top-4 h-10 w-10 rotate-12 text-gold" />
      </div>
      <h1 className="mt-10 text-4xl font-extrabold tracking-[-0.05em] text-ink">Wrong turn?</h1>
      <p className="mt-3 max-w-md muted">That route does not exist in the LAKAD network. Let us get you back on track.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary"><Compass className="h-4 w-4" /> Back to pathfinder</Link>
        <Link to="/discover" className="btn-secondary">Browse places <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </div>
  )
}
