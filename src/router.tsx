import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ExploreHome } from './pages/ExploreHome'
import { Discover } from './pages/Discover'
import { Services } from './pages/Services'
import { ServiceGuidePage } from './pages/ServiceGuidePage'
import { PlaceDetails } from './pages/PlaceDetails'
import { SavedPlaces } from './pages/SavedPlaces'
import { Profile } from './pages/Profile'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'
import { AboutPage } from './pages/AboutPage'
import { StudentLeaders } from './pages/StudentLeaders'
import { Admin } from './pages/Admin'
import { NotFound } from './pages/NotFound'

const MapPage = lazy(() => import('./pages/MapPage').then((module) => ({ default: module.MapPage })))

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Login /> },
      { path: '/explore', element: <ExploreHome /> },
      { path: '/discover', element: <Discover /> },
      {
        path: '/map',
        element: (
          <Suspense fallback={<div className="page-container py-24 text-center muted">Loading campus map…</div>}>
            <MapPage />
          </Suspense>
        ),
      },
      { path: '/services', element: <Services /> },
      { path: '/services/:serviceId', element: <ServiceGuidePage /> },
      { path: '/places/:id', element: <PlaceDetails /> },
      { path: '/saved', element: <SavedPlaces /> },
      { path: '/profile', element: <Profile /> },
      { path: '/leader', element: <StudentLeaders /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/login', element: <Login /> },
      { path: '/signup', element: <SignUp /> },
      { path: '/admin', element: <Admin /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])