import type { ButtonHTMLAttributes, ReactNode } from 'react'

export interface IconProps {
  name: string
  className?: string
}

/** Uses the Material Symbols font already loaded by index.html. */
export function Icon({ name, className = '' }: IconProps) {
  return (
    <span aria-hidden="true" className={`inline-block shrink-0 font-symbols text-headline-sm leading-none normal-case tracking-normal ${className}`}>
      {name}
    </span>
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'inverse' | 'danger'
  size?: 'default' | 'compact' | 'icon'
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  fullWidth?: boolean
  loading?: boolean
  pressed?: boolean
}

const variants = {
  primary: 'border-primary bg-primary text-on-primary active:bg-on-primary-fixed-variant data-[pressed=true]:bg-on-primary-fixed-variant',
  secondary: 'border-border-brand-strong bg-surface-container-lowest text-primary active:bg-surface-container data-[pressed=true]:bg-surface-container',
  ghost: 'border-transparent bg-transparent text-on-surface-variant active:bg-surface-container data-[pressed=true]:bg-surface-container',
  inverse: 'border-transparent bg-transparent text-on-primary active:bg-on-primary/20 data-[pressed=true]:bg-on-primary/20',
  danger: 'border-error bg-error text-on-error active:bg-on-error-container data-[pressed=true]:bg-on-error-container',
}

const sizes = {
  default: 'min-h-12 gap-space-sm px-space-md py-3 text-body-lg',
  compact: 'min-h-9 gap-space-xs px-3 py-space-sm text-body-sm',
  icon: 'size-11 shrink-0 p-3',
}

/** Primary and secondary CTAs from buy_fractional_token and transaction_failed. */
export function Button({
  children, variant = 'primary', size = 'default', leadingIcon, trailingIcon,
  fullWidth = false, loading = false, pressed, disabled, className = '', type = 'button', ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-pressed={pressed}
      data-pressed={pressed}
      className={`inline-flex items-center justify-center rounded-md border font-sans font-semibold transition motion-reduce:transition-none enabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading ? <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  )
}
