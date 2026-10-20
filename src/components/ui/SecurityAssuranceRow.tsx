import type { ReactNode } from 'react'
import { Icon } from './Button'

export interface SecurityAssuranceItem {
  id: string
  label: string
  icon?: ReactNode
}
export interface SecurityAssuranceRowProps {
  items: readonly SecurityAssuranceItem[]
  label?: string
  className?: string
}

/** Compact custody/encryption labels beneath the add-funds and review CTAs. */
export function SecurityAssuranceRow({ items, label = 'Security assurances', className = '' }: SecurityAssuranceRowProps) {
  return (
    <ul aria-label={label} className={`flex flex-wrap items-center justify-center gap-x-space-md gap-y-space-sm text-on-surface-variant ${className}`}>
      {items.map(item => <li key={item.id} className="inline-flex items-center gap-1 font-label-mono-sm text-label-mono-sm"><span aria-hidden="true" className="flex text-primary">{item.icon ?? <Icon name="verified_user" className="text-body-md" />}</span>{item.label}</li>)}
    </ul>
  )
}
