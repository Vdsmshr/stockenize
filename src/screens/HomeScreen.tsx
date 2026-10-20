import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import AppShell from '../components/layout/AppShell'
import {
  AmountPresets, AssetIdentity, BottomSheet, BottomTabBar, Button, ChartCard, Chip,
  CopyableIdentifier, CurrencyInput, HoldingCard, Icon, KeyValueSummary, NoticePanel,
  PaymentMethodOption, PriceChangeIndicator, ProfileAvatar, ScreenHeader, SurfaceCard, TextInput,
} from '../components/ui'
import { homeDashboardData as data } from '../data/homeDashboard'
import { screenBrandImages } from '../data/brandLogo'
import { demoContent } from '../data/demoContent'
import { addFundsData } from '../data/addFunds'
import { buyFractionalTokenData } from '../data/buyFractionalToken'
import { marketExploreData } from '../data/marketExplore'
import { portfolioData } from '../data/portfolio'
import { stockDetailBbcaData } from '../data/stockDetailBbca'
import type { EquityData, HoldingData } from '../types'
import type { HomePanelId } from '../types/demo'

const idr = (value: number) => `Rp ${new Intl.NumberFormat('en-US').format(value)}`
type Panel = { kind: HomePanelId } | { kind: 'asset'; ticker: string }

function TransferPreview({ kind }: { kind: 'deposit' | 'withdraw' }) {
  const [amount, setAmount] = useState<string>(String(addFundsData.amountIdr))
  const [method, setMethod] = useState<string>(addFundsData.selectedPaymentMethod)
  const [complete, setComplete] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const numericAmount = Number(amount.replace(/\D/g, ''))
  const minimum = addFundsData.minimumDepositIdr
  const balance = buyFractionalTokenData.availableBalanceIdr
  const invalid = !Number.isSafeInteger(numericAmount) || numericAmount < minimum || (kind === 'withdraw' && numericAmount > balance)
  function updateAmount(value: string) { setAmount(value.replace(/\D/g, '')); setComplete(false) }
  return (
    <form onSubmit={event => { event.preventDefault(); setSubmitted(true); if (!invalid) setComplete(true) }} className="flex flex-col gap-space-md">
      <Chip variant="primary">Demo only · no money moves</Chip>
      <AmountPresets options={addFundsData.presetAmountsIdr.map(value => ({ value }))} value={numericAmount} onChange={value => updateAmount(String(value))} />
      <CurrencyInput label={kind === 'deposit' ? addFundsData.amountPrompt : 'How much to withdraw?'} value={numericAmount ? new Intl.NumberFormat('id-ID').format(numericAmount) : ''} placeholder="0" onChange={event => updateAmount(event.target.value)} onClear={() => updateAmount('')} error={submitted && invalid ? kind === 'withdraw' && numericAmount > balance ? 'Amount exceeds your demo cash balance.' : `Enter at least ${idr(minimum)}.` : undefined} balanceHint={`Available cash: ${idr(balance)}`} />
      {kind === 'deposit' ? <fieldset className="flex flex-col gap-space-sm"><legend className="mb-space-sm font-body-md text-body-md font-semibold">Select payment method</legend>{addFundsData.paymentMethods.map(option => <PaymentMethodOption key={option.id} name="top-up-method" value={option.id} title={option.name} description={option.description} icon={<Icon name={option.icon} />} badge={'badge' in option ? option.badge : undefined} checked={method === option.id} onChange={value => { setMethod(value); setComplete(false) }} />)}</fieldset> : <SurfaceCard variant="tinted"><p className="font-body-md text-body-md font-semibold">Connected bank account</p><p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">Demo withdrawal destination · no live bank connected</p></SurfaceCard>}
      <KeyValueSummary items={[{ id: 'amount', label: 'Amount', value: idr(numericAmount) }, { id: 'fee', label: 'Demo fee', value: idr(0) }, { id: 'total', label: 'Total', value: idr(numericAmount), emphasis: 'total' }]} />
      {complete && <NoticePanel variant="success" title="Preview complete">Your {kind === 'deposit' ? 'top-up' : 'withdrawal'} of {idr(numericAmount)} is ready to preview. Your actual balance is unchanged.</NoticePanel>}
      <Button fullWidth type="submit" trailingIcon={<Icon name="arrow_forward" />}>{kind === 'deposit' ? 'Preview payment' : 'Preview withdrawal'}</Button>
    </form>
  )
}

function MarketPreview({ onSelect }: { onSelect: (equity: EquityData) => void }) {
  const [query, setQuery] = useState('')
  const matches = marketExploreData.equities.filter(asset => `${asset.ticker} ${asset.name}`.toLowerCase().includes(query.toLowerCase().trim()))
  return <div className="flex flex-col gap-space-md"><TextInput label="Search equities" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={marketExploreData.search.placeholder} leadingIcon={<Icon name="search" />} />
    {matches.map(asset => <button type="button" key={asset.ticker} onClick={() => onSelect(asset)} className="flex min-w-0 items-center justify-between gap-space-sm rounded-lg bg-surface-container-lowest p-space-md text-left active:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"><AssetIdentity ticker={asset.ticker} name={asset.name} monogram={demoContent.home.monograms[asset.ticker]} size="compact" /><span className="shrink-0 text-right"><span className="block font-label-mono text-label-mono">{idr(asset.priceIdr)}</span><PriceChangeIndicator percent={asset.dailyChangePercent} showIcon={false} /></span></button>)}
    {!matches.length && <NoticePanel title={marketExploreData.emptyState.title} action={<Button variant="ghost" size="compact" onClick={() => setQuery('')}>{marketExploreData.emptyState.resetLabel}</Button>}>{marketExploreData.emptyState.description}</NoticePanel>}
  </div>
}

export function HomeScreen() {
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const [panel, setPanel] = useState<Panel | null>(null)
  const copy = demoContent.home
  const selectedEquity = panel?.kind === 'asset' ? marketExploreData.equities.find(asset => asset.ticker === panel.ticker) : undefined
  const selectedHolding = selectedEquity ? data.holdings.find(holding => holding.ticker === selectedEquity.ticker) as HoldingData | undefined : undefined
  const panelCopy = panel && panel.kind !== 'asset' ? copy.panels[panel.kind] : null
  const activeTab = panel?.kind === 'market' || panel?.kind === 'portfolio' || panel?.kind === 'profile' ? panel.kind : panel?.kind === 'history' ? 'activity' : 'home'
  function selectTab(id: string) {
    if (id === 'home') setPanel(null)
    else if (id === 'activity') setPanel({ kind: 'history' })
    else if (id === 'market' || id === 'portfolio' || id === 'profile') setPanel({ kind: id })
  }
  const showAsset = (ticker: string) => setPanel({ kind: 'asset', ticker })
  return (
    <AppShell
      topBar={<ScreenHeader title={demoContent.brandName} subtitle="Home" logo={<img src={screenBrandImages.home.src} alt={screenBrandImages.home.alt} className="size-full scale-125 object-cover" />}
        actions={<Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setPanel({ kind: 'notifications' })}><Icon name="notifications_none" /></Button>}
        avatar={<button type="button" aria-label="Open investor profile" className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-70" onClick={() => setPanel({ kind: 'profile' })}><ProfileAvatar src={data.investor.avatar.src} alt={data.investor.avatar.alt} initials="GH" /></button>} />}
      bottomTabBar={<BottomTabBar items={data.tabs} activeId={activeTab} onChange={selectTab} />}>
      <motion.div initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-space-md px-gutter-mobile pb-space-lg pt-space-md">
        <div className="flex items-center justify-between gap-space-sm">
          <div className="min-w-0"><h2 className="font-headline-md text-headline-md">{data.greeting}</h2><div className="mt-space-xs flex items-center gap-space-sm font-label-mono-sm text-label-mono-sm text-on-surface-variant"><span>Investor ID: {data.investor.id}</span><span className="text-outline-variant">•</span><span className="text-primary">Verified KYC</span></div></div>
          <div className="flex shrink-0 items-center gap-1"><span aria-hidden="true" className="text-headline-md">👋</span><Chip variant="neutral" icon={<span className="size-1.5 shrink-0 rounded-full bg-positive" />}>{data.networkLabel}</Chip></div>
        </div>

        <ChartCard compact label={copy.portfolioLabel} value={idr(data.portfolio.totalValueIdr)} points={data.portfolio.chart}
          badge={<Chip variant="primary">{data.portfolio.compositionLabel}</Chip>}
          change={<PriceChangeIndicator amountIdr={data.portfolio.gainIdr} percent={data.portfolio.gainPercent} variant="badge" />} caption={data.portfolio.rangeLabel}
          footer={<div className="grid grid-cols-4 gap-space-sm">{data.quickActions.map(action => <button key={action.id} type="button" onClick={() => setPanel({ kind: action.id as HomePanelId })} className="flex min-w-0 flex-col items-center gap-space-sm rounded-md bg-surface-container-low px-1 py-3 font-body-sm text-body-sm transition active:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"><span className={`flex size-9 items-center justify-center rounded-full ${action.id === 'deposit' ? 'bg-primary-container text-on-primary' : 'bg-primary-fixed text-primary'}`}><Icon name={action.icon} /></span>{action.label}</button>)}</div>} />

        <button type="button" onClick={() => setPanel({ kind: 'history' })} className="flex items-center gap-space-sm rounded-md bg-primary-fixed/70 p-3 text-left active:bg-primary-fixed focus-visible:outline-2 focus-visible:outline-primary">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary"><Icon name="payments" className="text-body-lg" /></span>
          <span className="min-w-0 flex-1"><span className="block font-body-sm text-body-sm font-medium">{data.dividend.title}</span><span className="mt-1 block font-label-mono-sm text-label-mono-sm text-on-surface-variant">{data.dividend.description}</span></span>
          <span className="rounded-sm bg-surface-container-lowest px-2 py-1 font-label-mono-sm text-label-mono-sm text-primary">Claimed</span>
        </button>

        <section aria-labelledby="holdings-title" className="flex flex-col gap-space-sm">
          <div className="flex items-center justify-between gap-space-sm"><div className="flex items-center gap-space-sm"><h2 id="holdings-title" className="font-headline-sm text-headline-sm">{copy.holdingsTitle}</h2><Chip variant="primary">{data.holdings.length} Assets</Chip></div><button type="button" onClick={() => setPanel({ kind: 'portfolio' })} className="inline-flex min-h-9 items-center gap-1 rounded-sm font-body-sm text-body-sm font-medium text-primary active:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary">{copy.seeAll}<Icon name="chevron_right" className="text-body-md" /></button></div>
          {data.holdings.map(holding => <HoldingCard key={holding.ticker} holding={holding} monogram={copy.monograms[holding.ticker]} category={holding.ticker === 'GOTO' ? 'TECH' : 'RWA-EQ'} onPress={() => showAsset(holding.ticker)} />)}
        </section>

        <section aria-labelledby="market-title" className="flex flex-col gap-space-sm">
          <div className="flex items-center justify-between gap-space-sm"><h2 id="market-title" className="inline-flex items-center gap-1 font-headline-sm text-headline-sm"><span className="flex text-primary"><Icon name="bolt" /></span>{copy.marketTitle}</h2><span className="inline-flex items-center gap-1 font-label-mono-sm text-label-mono-sm text-on-surface-variant"><span className="size-1.5 rounded-full bg-positive" />{data.marketStatus}</span></div>
          <SurfaceCard padding="compact"><div className="flex flex-col">{data.marketPulse.map(asset => <button type="button" key={asset.ticker} onClick={() => showAsset(asset.ticker)} className="flex min-w-0 items-center gap-space-sm rounded-md p-space-sm text-left active:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary"><span className={`flex size-8 shrink-0 items-center justify-center rounded-full font-label-mono-sm text-label-mono-sm ${asset.ticker === 'TLKM' ? 'bg-negative-tint text-negative' : 'bg-primary-fixed text-primary'}`}>{copy.monograms[asset.ticker]}</span><span className="min-w-0 flex-1"><span className="block font-body-sm text-body-sm font-semibold">{asset.ticker}</span><span className="block truncate font-label-mono-sm text-label-mono-sm text-on-surface-variant">{copy.marketDescriptions[asset.ticker]}</span></span><span className="shrink-0 text-right"><span className="block font-label-mono-sm text-label-mono-sm">{idr(asset.priceIdr)}</span><PriceChangeIndicator percent={asset.dailyChangePercent} showIcon={false} /></span></button>)}</div><Button fullWidth variant="secondary" size="compact" onClick={() => setPanel({ kind: 'market' })} trailingIcon={<Icon name="arrow_forward" className="text-body-md" />}>{copy.exploreMarket}</Button></SurfaceCard>
        </section>

        <SurfaceCard variant="tinted" className="bg-linear-to-br from-primary-fixed/70 to-surface-container-low">
          <p className="flex items-center gap-space-sm font-body-sm text-body-sm font-semibold text-on-primary-fixed"><span className="flex size-6 items-center justify-center rounded-full bg-primary-container text-on-primary"><Icon name="school" className="text-body-md" /></span>{data.education.title.toUpperCase()}</p>
          <h2 className="mt-space-md font-headline-sm text-headline-sm">{data.education.heading}</h2><p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">{data.education.description}</p>
          <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-sm"><Chip dot>Contract: {data.education.contractDisplay}</Chip><button type="button" onClick={() => setPanel({ kind: 'education' })} className="inline-flex min-h-9 items-center gap-1 rounded-sm font-label-mono-sm text-label-mono-sm text-primary active:bg-primary-fixed focus-visible:outline-2 focus-visible:outline-primary">{data.education.action.label}<Icon name="launch" className="text-body-sm" /></button></div>
        </SurfaceCard>
      </motion.div>

      <BottomSheet open={panel !== null} title={selectedEquity?.name ?? panelCopy?.title ?? ''} description={panelCopy?.description} onClose={() => setPanel(null)}>
        {panel && <div key={panel.kind} className="flex flex-col gap-space-md">
          {(panel.kind === 'deposit' || panel.kind === 'withdraw') && <TransferPreview kind={panel.kind} />}
          {panel.kind === 'market' && <MarketPreview onSelect={asset => showAsset(asset.ticker)} />}
          {panel.kind === 'portfolio' && data.holdings.map(holding => <HoldingCard key={holding.ticker} holding={holding} onPress={() => showAsset(holding.ticker)} />)}
          {panel.kind === 'analytics' && <><ChartCard label={copy.portfolioLabel} value={idr(data.portfolio.totalValueIdr)} points={data.portfolio.chart} change={<PriceChangeIndicator percent={data.portfolio.gainPercent} amountIdr={data.portfolio.gainIdr} variant="badge" />} caption={data.portfolio.rangeLabel} /><KeyValueSummary title="Asset allocation" items={portfolioData.allocation.map(item => ({ id: item.label, label: item.label, value: `${item.percent}%` }))} /></>}
          {(panel.kind === 'history' || panel.kind === 'notifications') && <NoticePanel variant="success" title={data.dividend.title} badge={<Chip variant="positive">Claimed</Chip>}>{data.dividend.description}</NoticePanel>}
          {panel.kind === 'profile' && <><div className="flex items-center gap-space-md"><ProfileAvatar src={data.investor.avatar.src} alt={data.investor.avatar.alt} size="large" /><div><h3 className="font-headline-sm text-headline-sm">{data.investor.fullName}</h3><p className="font-body-sm text-body-sm text-on-surface-variant">{data.investor.email}</p></div></div><KeyValueSummary items={[{ id: 'id', label: 'Investor ID', value: data.investor.id }, { id: 'tier', label: 'Investor tier', value: 'Retail' }, { id: 'kyc', label: 'Verification', value: <Chip variant="positive">Verified KYC</Chip> }]} /><Button fullWidth variant="secondary" onClick={() => navigate('/login')} leadingIcon={<Icon name="login" />}>Open login</Button></>}
          {panel.kind === 'education' && <><NoticePanel title={data.education.heading}>{data.education.description}</NoticePanel><CopyableIdentifier value={stockDetailBbcaData.contract.copyValue} displayValue={data.education.contractDisplay} label="Demo contract:" /><p className="font-body-sm text-body-sm text-on-surface-variant">This is educational sample content from the design. The assets, custody claims, and dividends shown here are simulated.</p></>}
          {selectedEquity && <><AssetIdentity ticker={selectedEquity.ticker} name={selectedEquity.legalName} monogram={copy.monograms[selectedEquity.ticker]} category={selectedEquity.assetClass} /><p className="font-metric-headline text-metric-headline">{idr(selectedEquity.priceIdr)}</p><PriceChangeIndicator percent={selectedEquity.dailyChangePercent} variant="badge" /><KeyValueSummary items={[{ id: 'industry', label: 'Industry', value: selectedEquity.categoryLabel }, { id: 'minimum', label: 'Minimum investment', value: idr(selectedEquity.minimumInvestmentIdr) }]} />{selectedHolding && <HoldingCard holding={selectedHolding} variant="expanded" />}<NoticePanel title="Demo equity preview">Prices and holdings are static reference data. Trading is not connected in this prototype.</NoticePanel><Button fullWidth onClick={() => setPanel({ kind: 'market' })} trailingIcon={<Icon name="arrow_forward" />}>{copy.exploreMarket}</Button></>}
        </div>}
      </BottomSheet>
    </AppShell>
  )
}
