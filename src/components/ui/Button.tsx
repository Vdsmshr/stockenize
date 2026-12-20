import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faArrowLeft, faArrowRight, faArrowTrendDown, faArrowTrendUp, faChartPie, faCheck, faChevronLeft, faCircleCheck, faCircleExclamation, faCircleInfo, faCopy, faEye, faEyeSlash, faLock, faMagnifyingGlass, faMinus, faRightLeft, faShieldHalved, faSpinner, faTableCellsLarge, faUser, faWallet, faXmark } from '@fortawesome/free-solid-svg-icons'
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

export interface IconProps {
  name: string
  className?: string
}

config.autoAddCss = false

const icons = {
  grid_view: faTableCellsLarge,
  trending_up: faArrowTrendUp,
  trending_down: faArrowTrendDown,
  pie_chart: faChartPie,
  swap_horiz: faRightLeft,
  person: faUser,
  arrow_back_ios_new: faChevronLeft,
  arrow_back: faArrowLeft,
  arrow_forward: faArrowRight,
  close: faXmark,
  cancel: faXmark,
  check: faCheck,
  check_circle: faCircleCheck,
  verified_user: faShieldHalved,
  error: faCircleExclamation,
  visibility: faEye,
  visibility_off: faEyeSlash,
  remove: faMinus,
  lock: faLock,
  content_copy: faCopy,
  search: faMagnifyingGlass,
  wallet: faWallet,
  top_up: faArrowDown,
}

export function Icon({ name, className = '' }: IconProps) {
  return <FontAwesomeIcon icon={icons[name as keyof typeof icons] ?? faCircleInfo} aria-hidden="true" className={`size-4 shrink-0 ${className}`} />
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
  primary: 'border-primary bg-primary text-on-primary enabled:hover:bg-secondary active:bg-on-primary-fixed-variant data-[pressed=true]:bg-on-primary-fixed-variant',
  secondary: 'border-border-brand-strong bg-surface-container-lowest text-primary enabled:hover:bg-primary-fixed active:bg-surface-container data-[pressed=true]:bg-surface-container',
  ghost: 'border-transparent bg-transparent text-on-surface-variant enabled:hover:bg-surface-container-low active:bg-surface-container data-[pressed=true]:bg-surface-container',
  inverse: 'border-transparent bg-transparent text-on-primary enabled:hover:bg-on-primary/10 active:bg-on-primary/20 data-[pressed=true]:bg-on-primary/20',
  danger: 'border-error bg-error text-on-error enabled:hover:bg-error/90 active:bg-on-error-container data-[pressed=true]:bg-on-error-container',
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
      className={`inline-flex items-center justify-center rounded-md border font-sans font-semibold transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading ? <FontAwesomeIcon icon={faSpinner} aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  )
}
