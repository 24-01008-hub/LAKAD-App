import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  revealClip,
  revealLeft,
  revealRight,
  revealScale,
  revealUp,
  revealViewport,
  staggerContainer,
} from './scrollMotion'

type Direction = 'up' | 'left' | 'right' | 'scale' | 'clip'

const itemVariants = {
  up: revealUp,
  left: revealLeft,
  right: revealRight,
  scale: revealScale,
  clip: revealClip,
}

interface ScrollRevealProps {
  children: ReactNode
  direction?: Direction
  className?: string
  stagger?: boolean
  delay?: number
  amount?: number
}

export function ScrollReveal({
  children,
  direction = 'up',
  className = '',
  stagger = false,
  delay = 0,
  amount = revealViewport.amount,
}: ScrollRevealProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div className={className}>{children}</div>

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: revealViewport.once, amount }}
      variants={stagger ? staggerContainer(delay) : itemVariants[direction]}
      transition={stagger ? undefined : { delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

interface ScrollItemProps {
  children: ReactNode
  direction?: Direction
  className?: string
}

export function ScrollItem({ children, direction = 'up', className = '' }: ScrollItemProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div className={className}>{children}</div>

  return (
    <motion.div variants={itemVariants[direction]} className={className}>
      {children}
    </motion.div>
  )
}
