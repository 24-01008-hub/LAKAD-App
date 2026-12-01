import { type MouseEvent, type PointerEvent, type ReactNode, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, type HTMLMotionProps } from 'framer-motion'
import { LoaderCircle } from 'lucide-react'
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'ref'> {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  magnetic?: boolean
  children?: ReactNode
}

const variants: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
}

const sizes = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}

interface Ripple {
  id: number
  x: number
  y: number
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  magnetic = true,
  children,
  disabled,
  style,
  onMouseMove,
  onMouseLeave,
  onPointerDown,
  ...props
}: ButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const rippleId = useRef(0)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.35 })
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.35 })
  const inactive = Boolean(disabled || loading)

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(event)
    if (!magnetic || inactive) return
    const rect = event.currentTarget.getBoundingClientRect()
    rawX.set((event.clientX - rect.left - rect.width / 2) * 0.16)
    rawY.set((event.clientY - rect.top - rect.height / 2) * 0.16)
  }

  const handleMouseLeave = (event: MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(event)
    rawX.set(0)
    rawY.set(0)
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event)
    if (inactive) return
    const rect = event.currentTarget.getBoundingClientRect()
    rippleId.current += 1
    const id = rippleId.current
    setRipples((current) => [...current, { id, x: event.clientX - rect.left, y: event.clientY - rect.top }])
  }

  return (
    <motion.button
      {...props}
      disabled={inactive}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      style={{ ...style, x, y }}
      whileHover={inactive ? undefined : { scale: 1.045 }}
      whileTap={inactive ? undefined : { scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className={cn(variants[variant], sizes[size], 'interactive-btn disabled:cursor-not-allowed disabled:opacity-60', className)}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
        {children}
      </span>
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="pointer-events-none absolute z-0 h-5 w-5 rounded-full bg-white/60"
          style={{ left: ripple.x - 10, top: ripple.y - 10 }}
          initial={{ scale: 0, opacity: 0.7 }}
          animate={{ scale: 16, opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          onAnimationComplete={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
        />
      ))}
    </motion.button>
  )
}
