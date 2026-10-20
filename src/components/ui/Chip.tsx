import type { ReactNode } from 'react'

export type ChipVariant = 'neutral' | 'primary' | 'positive' | 'negative' | 'outline'
export interface ChipProps {
  children: ReactNode
  variant?: ChipVariant
  size?: 'small' | 'default'
  icon?: ReactNode
  dot?: boolean
  selected?: boolean
  onPress?: () => void
  disabled?: boolean
  className?: string
  label?: string
}
const tones = {
  neutral: 'border-transparent bg-surface-container text-on-surface-variant',
  primary: 'border-transparent bg-primary-container text-on-primary-container',
  positive: 'border-transparent bg-positive-tint text-on-tertiary-container',
  negative: 'border-transparent bg-negative-tint text-on-error-container',
  outline: 'border-border-brand bg-surface-container-lowest text-on-surface-variant',
}

/** Verification badges, category pills, and asset tags from the references. */
export function Chip({ children, variant = 'neutral', size = 'small', icon, dot, selected = false, onPress, disabled = false, className = '', label }: ChipProps) {
  const styles = `inline-flex max-w-full items-center justify-center gap-1 rounded-full border font-mono ${size === 'small' ? 'px-2 py-1 text-label-mono-sm' : 'px-3 py-space-sm text-label-mono'} ${selected ? 'border-primary bg-primary text-on-primary' : tones[variant]} ${className}`
  const content = <>{dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}{icon}{children}</>
  return onPress ? (
    <button type="button" aria-label={label} aria-pressed={selected} disabled={disabled} onClick={onPress}
      className={`${styles} min-h-9 transition enabled:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40`}>{content}</button>
  ) : <span aria-label={label} className={`${styles} ${disabled ? 'opacity-40' : ''}`}>{content}</span>
}
