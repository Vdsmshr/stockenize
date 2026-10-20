import type { HTMLAttributes } from 'react'

export interface SurfaceCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'tinted' | 'outlined' | 'elevated'
  padding?: 'none' | 'compact' | 'default' | 'spacious'
  radius?: 'default' | 'investment' | 'featured'
}

const variants = {
  default: 'border-transparent bg-surface-container-lowest',
  tinted: 'border-transparent bg-surface-container-low',
  outlined: 'border-border-brand bg-surface-container-lowest',
  elevated: 'border-border-brand bg-surface-container-lowest shadow-sm',
}
const paddings = { none: 'p-0', compact: 'p-space-sm', default: 'p-space-md', spacious: 'p-space-lg' }
const radii = { default: 'rounded-lg', investment: 'rounded-investment-card', featured: 'rounded-featured-card' }

/** White and lavender surfaces used throughout the supplied screens. */
export function SurfaceCard({ variant = 'default', padding = 'default', radius = 'default', className = '', ...props }: SurfaceCardProps) {
  return <div {...props} className={`min-w-0 border text-on-surface ${variants[variant]} ${paddings[padding]} ${radii[radius]} ${className}`} />
}
