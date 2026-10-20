import type { ReactNode } from 'react'

export interface SummaryItem {
  id: string
  label: ReactNode
  value: ReactNode
  description?: string
  badge?: ReactNode
  emphasis?: 'default' | 'primary' | 'total'
}
export interface KeyValueSummaryProps {
  items: readonly SummaryItem[]
  title?: string
  accessory?: ReactNode
  className?: string
}

/** Fee/order breakdown and aligned facts from checkout, receipts, and add funds. */
export function KeyValueSummary({ items, title, accessory, className = '' }: KeyValueSummaryProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      {(title || accessory) && <div className="mb-space-md flex items-center justify-between gap-space-sm">{title && <h2 className="font-headline-sm text-headline-sm">{title}</h2>}{accessory}</div>}
      <dl className="flex flex-col gap-space-sm">
        {items.map(item => <div key={item.id} className={`flex flex-wrap items-start justify-between gap-x-space-md gap-y-1 ${item.emphasis === 'total' ? 'mt-space-sm border-t border-divider pt-space-md' : ''}`}>
          <dt className="min-w-0 flex-1"><span className={`${item.emphasis === 'total' ? 'font-headline-sm text-headline-sm text-on-surface' : 'font-body-md text-body-md text-on-surface-variant'}`}>{item.label}</span>{item.description && <span className="mt-1 block font-label-mono-sm text-label-mono-sm text-on-surface-variant">{item.description}</span>}</dt>
          <dd className={`ml-auto flex max-w-full flex-wrap items-center justify-end gap-1 break-words text-right tabular-nums ${item.emphasis === 'total' ? 'font-headline-sm text-headline-sm text-primary' : item.emphasis === 'primary' ? 'font-label-mono text-label-mono text-primary' : 'font-label-mono text-label-mono text-on-surface'}`}>{item.value}{item.badge}</dd>
        </div>)}
      </dl>
    </div>
  )
}
