import type { ReactNode } from 'react'
import { Button, Icon } from './Button'

export interface NoticePanelProps {
  title?: string
  children: ReactNode
  variant?: 'info' | 'success' | 'error' | 'brand'
  icon?: ReactNode
  badge?: ReactNode
  action?: ReactNode
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
}

const variants = {
  info: 'bg-surface-container-low text-on-surface',
  success: 'bg-positive-tint text-on-surface',
  error: 'bg-error-container text-on-error-container',
  brand: 'bg-primary-container text-on-primary',
}
const iconColors = { info: 'bg-primary-fixed text-primary', success: 'bg-positive-tint text-positive', error: 'bg-error-container text-error', brand: 'bg-on-primary/20 text-on-primary' }

/** Security explanations, the dividend notice, and settlement/error feedback. */
export function NoticePanel({ title, children, variant = 'info', icon, badge, action, onDismiss, dismissLabel = 'Dismiss notice', className = '' }: NoticePanelProps) {
  return (
    <div role={variant === 'error' ? 'alert' : variant === 'success' ? 'status' : undefined} className={`flex min-w-0 items-start gap-space-sm rounded-lg p-space-md ${variants[variant]} ${className}`}>
      <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-full ${iconColors[variant]}`}>{icon ?? <Icon name={variant === 'success' ? 'check_circle' : variant === 'error' ? 'error' : 'verified_user'} />}</span>
      <div className="min-w-0 flex-1">
        {(title || badge) && <div className="mb-1 flex flex-wrap items-center gap-space-sm">{title && <p className="font-body-md text-body-md font-semibold">{title}</p>}{badge}</div>}
        <div className={`font-body-sm text-body-sm ${variant === 'brand' ? 'text-on-primary/90' : variant === 'error' ? 'text-on-error-container' : 'text-on-surface-variant'}`}>{children}</div>
        {action && <div className="mt-space-sm">{action}</div>}
      </div>
      {onDismiss && <Button variant={variant === 'brand' ? 'inverse' : 'ghost'} size="icon" aria-label={dismissLabel} onClick={onDismiss}><Icon name="close" /></Button>}
    </div>
  )
}
