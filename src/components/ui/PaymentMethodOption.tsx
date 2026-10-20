import { useId } from 'react'
import type { ReactNode } from 'react'
import { Chip } from './Chip'
import { Icon } from './Button'

export interface PaymentMethodOptionProps {
  name: string
  value: string
  title: string
  description: string
  checked: boolean
  onChange: (value: string) => void
  icon?: ReactNode
  badge?: string
  disabled?: boolean
  className?: string
}

/** Native radio option used for payment source and deposit method selection. */
export function PaymentMethodOption({ name, value, title, description, checked, onChange, icon, badge, disabled = false, className = '' }: PaymentMethodOptionProps) {
  const id = useId()
  return (
    <label htmlFor={id} className={`relative flex min-w-0 items-center gap-space-sm rounded-lg border bg-surface-container-lowest p-space-md transition-colors ${checked ? 'border-primary-fixed' : 'border-border-brand'} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer active:bg-surface-container-low'} ${className}`}>
      <input id={id} type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onChange(value)} className="peer sr-only" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary" />
      {icon && <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary-fixed text-primary">{icon}</span>}
      <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-space-xs"><span className="font-body-md text-body-md font-semibold text-on-surface">{title}</span>{badge && <Chip variant="primary">{badge}</Chip>}</span><span className="mt-1 block font-body-sm text-body-sm text-on-surface-variant">{description}</span></span>
      <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-full ${checked ? 'bg-primary-container text-on-primary' : 'bg-primary-fixed'}`}>{checked && <Icon name="check" className="text-body-md" />}</span>
    </label>
  )
}
