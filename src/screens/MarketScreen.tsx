import { PageHeading } from '../components/ui/PageHeading'
import { Icon } from '../components/ui/Button'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { AssetIdentity, Button, NoticePanel, PriceChangeIndicator, SegmentedSelector, SurfaceCard, TextInput } from '../components/ui'
import { useDemo } from '../context/useDemo'
import { idr } from '../utils/finance'

export function MarketScreen() {
  const { equities } = useDemo()
  const filters = [{ id: 'all', label: 'All' }, ...[...new Set(equities.map(e => e.industry))].map(id => ({ id, label: id[0].toUpperCase() + id.slice(1) }))]
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('ticker')
  const navigate = useNavigate()
  const matches = [...equities].filter(e => e.isActive).filter(e => (filter === 'all' || e.industry === filter) && `${e.ticker} ${e.name}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'price' ? a.priceIdr - b.priceIdr : sort === 'change' ? b.dailyChangePercent - a.dailyChangePercent : a.ticker.localeCompare(b.ticker))
  return <DemoPage title="Market" tab="market"><PageHeading title="Market" description="Explore stocks and discover your next investment opportunity." /><TextInput leadingIcon={<Icon name="search" />} label="Search equities" type="search" placeholder="Company name or ticker" value={query} onChange={e => setQuery(e.target.value)} /><SegmentedSelector label="Industry" options={filters} value={filter} onChange={setFilter} variant="pills" /><label className="text-body-md">Sort by<select className="ml-space-sm rounded-md bg-surface-container-low p-3" value={sort} onChange={e => setSort(e.target.value)}><option value="ticker">Ticker</option><option value="price">Price: low to high</option><option value="change">Daily change</option></select></label><p role="status" className="text-body-sm text-on-surface-variant">{matches.length} of {equities.filter(e => e.isActive).length} listings</p>{matches.map(e => <button key={e.ticker} onClick={() => navigate(`/stocks/${e.ticker}`)} className="rounded-lg text-left transition-colors duration-150 hover:bg-surface-container-low active:bg-surface-container"><SurfaceCard><AssetIdentity ticker={e.ticker} name={e.name} monogram={e.ticker.slice(0, 2)} category={e.categoryLabel} /><div className="mt-space-md flex flex-wrap items-center justify-between gap-space-sm"><span className="text-headline-sm font-semibold tabular-nums">{idr(e.priceIdr)}</span><PriceChangeIndicator percent={e.dailyChangePercent} /></div><p className="mt-space-sm text-body-sm text-on-surface-variant">Minimum {idr(e.minimumInvestmentIdr)} · View equity →</p></SurfaceCard></button>)}{!matches.length && <NoticePanel title="No matching equities" action={<Button variant="secondary" onClick={() => { setQuery(''); setFilter('all') }}>Reset search & filters</Button>}>Try another name or industry.</NoticePanel>}</DemoPage>
}

