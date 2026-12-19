import { useId } from 'react'
import type { ReactNode } from 'react'
import type { ChartPoint } from '../../types'
import { SurfaceCard } from './SurfaceCard'
import { SegmentedSelector } from './SegmentedSelector'
import type { SegmentOption } from './SegmentedSelector'

export interface ChartCardProps {
  label: string
  value: ReactNode
  points: readonly ChartPoint[]
  change?: ReactNode
  badge?: ReactNode
  caption?: string
  startLabel?: string
  endLabel?: string
  ranges?: readonly SegmentOption[]
  selectedRange?: string
  onRangeChange?: (value: string) => void
  tone?: 'primary' | 'positive' | 'negative'
  loading?: boolean
  className?: string
  footer?: ReactNode
  compact?: boolean
}

/** Responsive SVG area chart based on home_dashboard, portfolio, and stock_detail_bbca. */
export function ChartCard({ label, value, points, change, badge, caption, startLabel, endLabel, ranges, selectedRange, onRangeChange, tone = 'primary', loading = false, className = '', footer, compact = false }: ChartCardProps) {
  const gradientId = useId().replace(/:/g, '')
  const values = points.filter(point => Number.isFinite(point.value))
  const min = Math.min(...values.map(point => point.value))
  const max = Math.max(...values.map(point => point.value))
  const span = max - min || Math.abs(max) * 0.01 || 1
  const coordinates = values.map((point, index) => ({
    x: values.length === 1 ? 150 : 6 + (index / (values.length - 1)) * 288,
    y: 128 - ((point.value - min) / span) * 104,
  }))
  const path = coordinates.map((point, index) => {
    if (index === 0) return `M${point.x},${point.y}`
    const previous = coordinates[index - 1]
    const midpoint = (previous.x + point.x) / 2
    return `C${midpoint},${previous.y} ${midpoint},${point.y} ${point.x},${point.y}`
  }).join(' ')
  const last = coordinates[coordinates.length - 1]
  const area = last ? `${path} L${last.x},144 L${coordinates[0].x},144 Z` : ''
  const color = tone === 'positive' ? 'var(--color-positive)' : tone === 'negative' ? 'var(--color-negative)' : 'var(--color-chart-primary)'
  const highlightColor = tone === 'primary' ? 'var(--color-chart-highlight)' : color
  return (
    <SurfaceCard className={className}>
      <div className="flex items-center justify-between gap-space-sm">
        <h2 className="font-body-sm text-body-sm text-on-surface-variant">{label}</h2>
        {badge}
      </div>
      <div className="mt-space-sm break-words font-metric-headline text-metric-headline tabular-nums">{value}</div>
      {change && <div className="mt-space-sm">{change}</div>}
      {loading ? <div role="status" className="mt-space-md flex aspect-[2/1] items-center justify-center rounded-md bg-surface-container-low font-body-sm text-body-sm text-on-surface-variant">Loading chart…</div> : values.length ? (
        <svg viewBox="0 0 300 150" preserveAspectRatio="none" role="img" aria-label={`${label}: ${values.map(point => `${point.label}: ${point.value}`).join(', ')}`} className={`mt-space-md w-full overflow-visible ${compact ? 'aspect-[3/1]' : 'aspect-[2/1]'}`}>
          <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.18" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {last && <><circle cx={last.x} cy={last.y} r="6" fill={highlightColor} opacity="0.18" /><circle cx={last.x} cy={last.y} r="3" fill={highlightColor} /></>}
        </svg>
      ) : <p role="status" className="flex aspect-[2/1] items-center justify-center font-body-sm text-body-sm text-on-surface-variant">No chart data</p>}
      {(startLabel || endLabel) && <div className="flex justify-between gap-space-sm font-label-mono-sm text-label-mono-sm text-on-surface-variant"><span>{startLabel}</span><span className="text-right">{endLabel}</span></div>}
      {caption && <p className="mt-space-sm text-right font-label-mono-sm text-label-mono-sm text-on-surface-variant">{caption}</p>}
      {ranges && <div className="mt-space-md"><SegmentedSelector options={ranges} value={selectedRange ?? ''} onChange={onRangeChange ?? (() => {})} disabled={!onRangeChange || loading} label={`${label} time range`} /></div>}
      {footer && <div className="mt-space-lg">{footer}</div>}
    </SurfaceCard>
  )
}
