import type { ReactNode } from 'react'
import type { HoldingData } from '../../types'
import { AssetIdentity } from './AssetIdentity'
import { Chip } from './Chip'
import { PriceChangeIndicator } from './PriceChangeIndicator'
import { SurfaceCard } from './SurfaceCard'

export interface HoldingCardProps {
  holding: Omit<HoldingData, 'ticker'> & { ticker: string }
  imageSrc?: string
  monogram?: string
  category?: string
  variant?: 'compact' | 'expanded'
  badge?: ReactNode
  onPress?: () => void
  disabled?: boolean
  className?: string
}

const rupiah = (value: number) => `Rp ${new Intl.NumberFormat('id-ID').format(value)}`

/** Compact dashboard rows and the featured BBCA holding on portfolio. */
export function HoldingCard({ holding, imageSrc, monogram, category, variant = 'compact', badge, onPress, disabled = false, className = '' }: HoldingCardProps) {
  const content = (
    <SurfaceCard variant="outlined" className={`${variant === 'expanded' ? 'border-t-2 border-t-primary' : ''} ${className}`}>
      <div className="flex items-start justify-between gap-space-sm">
        <AssetIdentity ticker={holding.ticker} name={holding.name} imageSrc={imageSrc} monogram={monogram} category={category} size="compact" />
        {variant === 'compact' ? <div className="shrink-0 text-right"><p className="font-body-md text-body-md font-semibold tabular-nums">{rupiah(holding.marketValueIdr)}</p><PriceChangeIndicator percent={holding.gainPercent} showIcon={false} /></div> : badge ?? (holding.newestBuyUnits !== undefined && <Chip variant="primary">Just added</Chip>)}
      </div>
      {variant === 'expanded' ? (
        <div className="mt-space-md flex flex-wrap justify-between gap-space-md rounded-md bg-surface-container-low p-space-sm">
          <div><p className="font-body-sm text-body-sm text-on-surface-variant">Total Holdings</p><p className="mt-1 font-headline-sm text-headline-sm tabular-nums">{holding.units} <span className="font-label-mono-sm text-label-mono-sm">{holding.ticker}</span></p>{holding.newestBuyUnits !== undefined && <p className="mt-1 font-label-mono-sm text-label-mono-sm text-primary">+{holding.newestBuyUnits} {holding.ticker} newest buy</p>}</div>
          <div className="ml-auto text-right"><p className="font-body-sm text-body-sm text-on-surface-variant">Market Valuation</p><p className="mt-1 font-headline-sm text-headline-sm tabular-nums">{rupiah(holding.marketValueIdr)}</p><PriceChangeIndicator percent={holding.gainPercent} amountIdr={holding.unrealizedGainIdr} showIcon={false} /></div>
        </div>
      ) : <p className="mt-space-sm font-label-mono-sm text-label-mono-sm text-on-surface-variant">{holding.units} Token • Avg {rupiah(holding.averagePriceIdr)}</p>}
      {holding.unrealizedGainIdr !== undefined && variant === 'compact' && <div className="mt-1"><PriceChangeIndicator amountIdr={holding.unrealizedGainIdr} showIcon={false} /><span className="ml-1 font-label-mono-sm text-label-mono-sm text-on-surface-variant">unrealized</span></div>}
      {holding.contractDisplay && <div className="mt-space-md flex flex-wrap justify-between gap-space-sm"><span className="font-label-mono-sm text-label-mono-sm text-on-surface-variant">Avg: {rupiah(holding.averagePriceIdr)}</span><Chip dot>{holding.contractDisplay}</Chip></div>}
    </SurfaceCard>
  )
  return onPress ? <button type="button" disabled={disabled} onClick={onPress} className="block w-full rounded-lg text-left transition-colors duration-150 hover:bg-surface-container-low active:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">{content}</button> : content
}
