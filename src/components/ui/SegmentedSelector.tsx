import { useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

export interface SegmentOption {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}
export interface SegmentedSelectorProps {
  options: readonly SegmentOption[]
  value: string
  onChange: (value: string) => void
  label: string
  variant?: 'segmented' | 'pills'
  disabled?: boolean
  className?: string
}

/** Chart ranges and market filters, with native radio-group keyboard behavior. */
export function SegmentedSelector({ options, value, onChange, label, variant = 'segmented', disabled = false, className = '' }: SegmentedSelectorProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const enabled = options.map((option, index) => !disabled && !option.disabled ? index : -1).filter(index => index >= 0)
  const selectedIndex = options.findIndex(option => option.id === value)
  const focusIndex = enabled.includes(selectedIndex) ? selectedIndex : enabled[0]
  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || !enabled.length) return
    event.preventDefault()
    const current = enabled.indexOf(index)
    const next = event.key === 'Home' ? enabled[0] : event.key === 'End' ? enabled[enabled.length - 1] : enabled[(current + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length]
    onChange(options[next].id)
    buttons.current[next]?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled || undefined} className={`flex min-w-0 gap-1 overflow-x-auto ${variant === 'segmented' ? 'rounded-md bg-surface-container-low p-1' : 'py-1'} ${className}`}>
      {options.map((option, index) => <button key={option.id} ref={element => { buttons.current[index] = element }} type="button" role="radio" aria-checked={value === option.id} tabIndex={index === focusIndex ? 0 : -1} disabled={disabled || option.disabled} onClick={() => onChange(option.id)} onKeyDown={event => handleKey(event, index)}
        className={`inline-flex min-h-9 items-center justify-center gap-1 whitespace-nowrap px-3 py-space-sm font-label-mono-sm text-label-mono-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40 ${variant === 'segmented' ? 'flex-1 rounded-sm' : 'shrink-0 rounded-full'} ${value === option.id ? 'bg-primary-container text-on-primary' : 'text-on-surface-variant active:bg-surface-container-high'}`}>
        {option.icon}{option.label}
      </button>)}
    </div>
  )
}
