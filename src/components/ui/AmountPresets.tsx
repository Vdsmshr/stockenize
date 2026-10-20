export interface AmountPresetOption {
  value: number
  label?: string
  disabled?: boolean
}
export interface AmountPresetsProps {
  options: readonly AmountPresetOption[]
  value?: number
  onChange: (value: number) => void
  disabled?: boolean
  label?: string
  className?: string
}

/** Quick investment/deposit amounts shown as a four-column row of pills. */
export function AmountPresets({ options, value, onChange, disabled, label = 'Suggested amounts', className = '' }: AmountPresetsProps) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-space-sm ${className}`}>
      {options.map(option => <button key={option.value} type="button" disabled={disabled || option.disabled} aria-pressed={value === option.value} onClick={() => onChange(option.value)}
        className={`min-h-11 min-w-0 flex-1 rounded-full border px-3 py-space-sm font-body-sm text-body-sm transition enabled:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40 ${value === option.value ? 'border-primary-container bg-primary-container text-on-primary' : 'border-border-brand bg-surface-container-lowest text-on-surface-variant'}`}>
        {option.label ?? `Rp ${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 0 }).format(option.value)}`}
      </button>)}
    </div>
  )
}
