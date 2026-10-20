import type { ReactNode } from 'react'
import { Button, Icon } from './Button'
import { TextInput } from './TextInput'
import type { TextInputProps } from './TextInput'

export interface CurrencyInputProps extends Omit<TextInputProps, 'type' | 'leadingIcon' | 'trailingAccessory'> {
  currencyLabel?: string
  balanceHint?: ReactNode
  onClear?: () => void
}

/** Rupiah entry from add_funds and buy_fractional_token; value stays caller-controlled. */
export function CurrencyInput({ currencyLabel = 'Rp', balanceHint, onClear, disabled, ...props }: CurrencyInputProps) {
  return (
    <div className="flex min-w-0 flex-col gap-space-sm">
      <TextInput {...props} disabled={disabled} type="text" inputMode={props.inputMode ?? 'numeric'} variant={props.variant ?? 'surface'}
        className={`font-metric-headline text-metric-headline tabular-nums ${props.className ?? ''}`}
        leadingIcon={<span className="font-headline-sm text-headline-sm text-primary">{currencyLabel}</span>}
        trailingAccessory={onClear ? <Button variant="ghost" size="icon" disabled={disabled} aria-label="Clear amount" onClick={onClear}><Icon name="cancel" /></Button> : undefined} />
      {balanceHint && <div className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant">{balanceHint}</div>}
    </div>
  )
}
