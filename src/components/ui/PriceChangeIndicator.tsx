import { Icon } from './Button'

export interface PriceChangeIndicatorProps {
  percent?: number
  amountIdr?: number
  variant?: 'inline' | 'badge'
  showIcon?: boolean
  className?: string
}

/** Signed price/gain values from dashboard, holdings, and asset detail. */
export function PriceChangeIndicator({ percent, amountIdr, variant = 'inline', showIcon = true, className = '' }: PriceChangeIndicatorProps) {
  const change = percent ?? amountIdr ?? 0
  const tone = change > 0 ? 'text-on-tertiary-container' : change < 0 ? 'text-on-error-container' : 'text-on-surface-variant'
  const background = change > 0 ? 'bg-positive-tint' : change < 0 ? 'bg-negative-tint' : 'bg-surface-container'
  const amount = amountIdr === undefined ? undefined : `${amountIdr > 0 ? '+' : amountIdr < 0 ? '−' : ''}Rp ${new Intl.NumberFormat('id-ID').format(Math.abs(amountIdr))}`
  const percentage = percent === undefined ? undefined : `${percent > 0 ? '+' : percent < 0 ? '−' : ''}${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Math.abs(percent))}%`
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 font-label-mono-sm text-label-mono-sm tabular-nums ${tone} ${variant === 'badge' ? `rounded-full px-2 py-1 ${background}` : ''} ${className}`}>
      {showIcon && <Icon name={change > 0 ? 'trending_up' : change < 0 ? 'trending_down' : 'remove'} className="text-body-md" />}
      {amount}{amount && percentage ? ` (${percentage})` : percentage}
    </span>
  )
}
