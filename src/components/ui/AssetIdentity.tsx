import { useState } from 'react'
import type { ReactNode } from 'react'
import { Chip } from './Chip'

export interface AssetIdentityProps {
  ticker: string
  name: string
  imageSrc?: string
  imageAlt?: string
  monogram?: string
  category?: string
  badge?: ReactNode
  size?: 'compact' | 'default'
  className?: string
}

const logos: Record<string, string> = { BBCA: '/stocks/BBCA.png', BBRI: '/stocks/BBRI.png', GOTO: '/stocks/GOTO.png' }

/** Issuer logo, ticker/category badge, and company label used on equity cards. */
export function AssetIdentity({ ticker, name, imageSrc, imageAlt, monogram, category, badge, size = 'default', className = '' }: AssetIdentityProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const logo = logos[ticker.toUpperCase()] ?? imageSrc
  const showLogo = logo && failedSrc !== logo
  return (
    <div className={`flex min-w-0 items-center gap-space-sm ${className}`}>
      <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md font-sans font-bold text-primary ${showLogo ? '' : 'bg-primary-fixed'} ${size === 'compact' ? 'size-9 text-body-md' : 'size-12 text-body-lg'}`}>
        {showLogo ? <img src={logo} alt={imageAlt ?? `${name} logo`} onError={() => setFailedSrc(logo)} className="size-full object-contain" /> : <span aria-hidden="true">{monogram ?? ticker.slice(0, 3)}</span>}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          <span className={`font-sans font-semibold text-on-surface ${size === 'compact' ? 'text-body-md' : 'text-headline-sm'}`}>{ticker}</span>
          {category && <Chip variant="primary">{category}</Chip>}
          {badge}
        </div>
        <p className="truncate font-body-sm text-body-sm text-on-surface-variant">{name}</p>
      </div>
    </div>
  )
}
