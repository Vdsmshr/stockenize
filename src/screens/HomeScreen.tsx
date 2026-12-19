import { useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { AssetIdentity, Button, Chip, KeyValueSummary, NoticePanel, PriceChangeIndicator, SurfaceCard } from '../components/ui'
import { useDemo } from '../context/useDemo'
import { idr, positionValue } from '../utils/finance'

export function HomeScreen() {
  const { state, equities, rules } = useDemo()
  const navigate = useNavigate()
  const invested = state.holdings.reduce((sum, h) => sum + h.costIdr, 0)
  const value = state.holdings.reduce((sum, h) => sum + positionValue(h.microUnits, equities.find(e => e.ticker === h.ticker)!.priceIdr), 0)
  return <DemoPage title="Home" tab="home">
    <div className="flex flex-wrap items-center justify-between gap-space-sm"><div><p className="text-body-sm text-on-surface-variant">Welcome back</p><h2 className="text-headline-md font-semibold break-words">{state.profile.alias}</h2></div><Chip variant="primary">Demo account</Chip></div>
    <SurfaceCard variant="tinted" padding="spacious"><p className="text-body-md text-on-surface-variant">Total account value</p><p className="my-space-sm text-metric-headline font-bold tabular-nums break-words">{idr(value + state.cashIdr + (state.reservedCashIdr ?? 0))}</p><PriceChangeIndicator amountIdr={value - invested} percent={invested ? (value - invested) / invested * 100 : 0} variant="badge" /><KeyValueSummary className="mt-space-lg" items={[{ id: 'assets', label: 'Equities', value: idr(value) }, { id: 'cash', label: 'Available cash', value: idr(state.cashIdr) }, ...(state.reservedCashIdr ? [{ id: 'reserved', label: 'Reserved for test chain', value: idr(state.reservedCashIdr) }] : [])]} /><div className="mt-space-lg grid grid-cols-2 gap-space-sm"><Button onClick={() => navigate('/add-funds')}>Add funds</Button><Button variant="secondary" onClick={() => navigate('/activity')}>History</Button></div></SurfaceCard>
    <section className="flex flex-col gap-space-sm" aria-labelledby="holdings"><div className="flex items-center justify-between"><h2 id="holdings" className="text-headline-sm font-semibold">Your holdings</h2><Button variant="ghost" size="compact" onClick={() => navigate('/portfolio')}>View all</Button></div>{state.holdings.map(h => { const e = equities.find(e => e.ticker === h.ticker)!; return <button key={h.ticker} onClick={() => navigate(`/stocks/${h.ticker}`)} className="rounded-lg text-left"><SurfaceCard className="flex flex-wrap items-center justify-between gap-space-sm"><AssetIdentity ticker={e.ticker} name={e.name} monogram={e.ticker.slice(0, 2)} size="compact" /><span className="text-body-md font-semibold tabular-nums">{idr(positionValue(h.microUnits, e.priceIdr))}</span></SurfaceCard></button> })}</section>
    {!state.holdings.length && <p className="text-body-md text-on-surface-variant">Your purchased demo tokens will appear here.</p>}
    <section className="flex flex-col gap-space-sm" aria-labelledby="market"><h2 id="market" className="text-headline-sm font-semibold">Market snapshot</h2>{equities.filter(e => e.isActive).slice(0, 3).map(e => <button key={e.ticker} onClick={() => navigate(`/stocks/${e.ticker}`)} className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-lowest p-space-md text-left"><span className="font-semibold text-body-md">{e.ticker}<span className="block text-body-sm text-on-surface-variant font-normal">{idr(e.priceIdr)}</span></span><PriceChangeIndicator percent={e.dailyChangePercent} /></button>)}<Button variant="secondary" onClick={() => navigate('/market')}>Explore all equities</Button></section>
    <section className="flex flex-col gap-space-sm" aria-labelledby="recent-activity">
      <h2 id="recent-activity" className="text-headline-sm font-semibold">Recent activity</h2>
      {state.orders.length ? state.orders.slice(0, 3).map(order => <Button key={order.id} variant="secondary"
        className="justify-between text-left" onClick={() => navigate(`/transactions/${order.id}`)}>
        <span>{order.description} <span className="block text-body-sm text-on-surface-variant">{order.status === 'success' ? 'Completed' : order.status === 'failed' ? 'Failed' : 'Pending'}</span></span>
        <span className="text-right tabular-nums">{idr(order.amountIdr)}</span>
      </Button>) : <p className="text-body-md text-on-surface-variant">No transactions yet.</p>}
    </section>
    <NoticePanel title="Learn with simulated money">Practice fractional investing from {idr(rules.minimum)}. Prices are simulated database snapshots. Purchases grant no real shares, custody or dividends. {rules.blockchainEnabled && 'New purchases use an educational test chain.'}</NoticePanel>
  </DemoPage>
}
