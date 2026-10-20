import type { HTMLAttributes, ReactNode } from 'react'
import { Button, Icon } from './Button'

export interface ScreenHeaderProps extends HTMLAttributes<HTMLElement> {
  title: string
  subtitle?: string
  logo?: ReactNode
  avatar?: ReactNode
  actions?: ReactNode
  onBack?: () => void
  backLabel?: string
}

/** Brand/title/back/action arrangement seen in home_dashboard and review_purchase. */
export function ScreenHeader({ title, subtitle, logo, avatar, actions, onBack, backLabel = 'Go back', className = '', ...props }: ScreenHeaderProps) {
  return (
    <header {...props} className={`flex min-w-0 shrink-0 items-center gap-space-sm border-b border-divider bg-surface px-gutter-mobile py-space-sm ${className}`}>
      {onBack && <Button variant="ghost" size="icon" aria-label={backLabel} onClick={onBack}><Icon name="arrow_back_ios_new" /></Button>}
      {logo && <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md">{logo}</span>}
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-headline-sm text-headline-sm">{title}</h1>
        {subtitle && <p className="truncate font-body-sm text-body-sm text-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-space-xs">{actions}</div>}
      {avatar}
    </header>
  )
}
