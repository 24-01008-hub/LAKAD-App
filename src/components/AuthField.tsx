import type { ReactNode } from 'react'
import { cn } from './Button'

interface AuthFieldProps {
  id: string
  label: string
  type: string
  value: string
  onChange: (value: string) => void
  icon: ReactNode
  action?: ReactNode
  autoComplete?: string
  required?: boolean
  minLength?: number
}

export function AuthField({
  id,
  label,
  type,
  value,
  onChange,
  icon,
  action,
  autoComplete,
  required = false,
  minLength,
}: AuthFieldProps) {
  return (
    <div className="auth-field">
      <span className="auth-icon pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">{icon}</span>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder=" "
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        className={cn('field auth-input', action && 'action')}
      />
      <label htmlFor={id} className="auth-label">{label}</label>
      {action && <span className="absolute right-3 top-1/2 -translate-y-1/2">{action}</span>}
    </div>
  )
}

const STRENGTH_LABELS = ['Add a password', 'Too short', 'Fair', 'Strong', 'Excellent']
const STRENGTH_COLORS = ['#d1d5db', '#dc2626', '#d97706', '#65a30d', '#15803d']

export function passwordScore(value: string) {
  if (!value) return 0
  let score = 1
  if (value.length >= 8) score += 1
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1
  return Math.min(score, 4)
}

export function PasswordMeter({ value }: { value: string }) {
  const score = passwordScore(value)
  const color = STRENGTH_COLORS[score]

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className="auth-strength">
            <span
              className="auth-strength-fill transition-all duration-500"
              style={{
                width: score >= step ? '100%' : '0%',
                backgroundColor: color,
                boxShadow: score >= step ? `0 0 10px ${color}66` : 'none',
              }}
            />
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] font-semibold text-ink/40" style={{ color: score ? color : undefined }}>
        {STRENGTH_LABELS[score]}
      </p>
    </div>
  )
}
