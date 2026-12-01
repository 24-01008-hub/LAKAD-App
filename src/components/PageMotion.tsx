import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { BrandMark, getBrandTheme } from './BrandMark'

export function PageMotion({ children, className = '' }: { children: ReactNode; className?: string }) {
  const location = useLocation()
  const theme = getBrandTheme(location.pathname)
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, filter: 'blur(4px)' }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className={`page-motion relative ${className}`}
    >
      <div aria-hidden="true" className="brand-watermark">
        <motion.div
          key={theme.id}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.82, rotate: -12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className="brand-watermark-inner"
        >
          <BrandMark variant="watermark" interactive={false} />
        </motion.div>
      </div>
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}
