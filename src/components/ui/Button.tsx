import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

export interface IconProps {
  name: string
  className?: string
}

const iconPaths: Record<string, string> = {
  grid_view: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  trending_up: 'M3 17l6-6 4 4 8-10 M15 5h6v6',
  trending_down: 'M3 7l6 6 4-4 8 10 M15 19h6v-6',
  pie_chart: 'M12 3v9h9 M9 3.5a9 9 0 1 0 11.5 11.5',
  swap_horiz: 'M3 8h16l-4-4 M21 16H5l4 4',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',
  arrow_back_ios_new: 'M15 5l-7 7 7 7', arrow_back: 'M20 12H4l7-7 M4 12l7 7',
  arrow_forward: 'M4 12h16l-7-7 M20 12l-7 7',
  close: 'M6 6l12 12 M6 18L18 6', cancel: 'M6 6l12 12 M6 18L18 6',
  check: 'M4 12l5 5L20 6', check_circle: 'M4 12l5 5L20 6',
  verified_user: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
  error: 'M12 8v5 M12 17h.01 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
  visibility: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  visibility_off: 'M3 3l18 18 M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12',
  remove: 'M4 12h16', lock: 'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4',
}
/** Local SVGs keep navigation legible before fonts load and while offline. */
export function Icon({ name, className = '' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`inline-block size-5 shrink-0 ${className}`}><path d={iconPaths[name] ?? 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8v5 M12 17h.01'} /></svg>
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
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
