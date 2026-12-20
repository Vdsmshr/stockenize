import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { AssetIdentity, Button, HoldingCard, PriceChangeIndicator, ProfileAvatar, SurfaceCard } from '../components/ui'
import { ActivityRow } from '../components/ui/ActivityRow'
import { HomeTutorial } from '../components/ui/HomeTutorial'
import { useDemo } from '../context/useDemo'
import { useAuth } from '../hooks/useAuth'
import { idr, positionValue, averagePrice } from '../utils/finance'
import { initials } from '../utils/initials'

export function HomeScreen() {
  const { state, equities, completeTutorial } = useDemo()
  const { session } = useAuth()
  const { state: navigationState } = useLocation()
  const navigate = useNavigate()
  const [replay] = useState(navigationState?.replayTutorial === true)
  useEffect(() => {
    if (navigationState?.replayTutorial === true) navigate('/', { replace: true, state: null })
  }, [navigate, navigationState])
  const holdings = state.holdings.flatMap(holding => {
    const equity = equities.find(e => e.ticker === holding.ticker)
    return equity ? [{ holding, equity, value: positionValue(holding.microUnits, equity.priceIdr) }] : []
  })
  const invested = holdings.reduce((sum, { holding }) => sum + holding.costIdr, 0)
  const value = holdings.reduce((sum, holding) => sum + holding.value, 0)
  const name = state.profile.alias.trim()
  return <DemoPage title="Home" tab="home">
    <button onClick={() => navigate('/profile')} data-tour="greeting" className="flex items-center gap-space-md rounded-md p-1 text-left hover:bg-surface-container-low">
      <ProfileAvatar src={state.profile.avatarSrc} initials={initials(name)} alt="Profile photo" size="large" />
      <h1 className="min-w-0 break-words text-headline-md font-semibold">Welcome back{name ? `, ${name.split(/\s+/u)[0]}` : ''}</h1>
    </button>
    <SurfaceCard variant="tinted" padding="spacious">
      <div data-tour="overview">
        <p className="text-body-md text-on-surface-variant">Total account value</p>
        <p className="my-space-sm text-metric-headline font-bold tabular-nums break-words">{idr(value + state.cashIdr + (state.reservedCashIdr ?? 0))}</p>
        <PriceChangeIndicator amountIdr={value - invested} percent={invested ? (value - invested) / invested * 100 : 0} variant="badge" />
      </div>
      <dl className="mt-space-lg grid gap-2 text-body-md">
        <div className="flex justify-between gap-2"><dt>Equities</dt><dd className="font-semibold tabular-nums">{idr(value)}</dd></div>
        <div data-tour="cash" className="flex justify-between gap-2"><dt>Available cash</dt><dd className="font-semibold tabular-nums">{idr(state.cashIdr)}</dd></div>
        {Boolean(state.reservedCashIdr) && <div className="flex justify-between gap-2"><dt>Reserved for test chain</dt><dd className="font-semibold tabular-nums">{idr(state.reservedCashIdr ?? 0)}</dd></div>}
      </dl>
      <div className="mt-space-lg grid grid-cols-2 gap-space-sm"><Button data-tour="funding" onClick={() => navigate('/add-funds')}>Add funds</Button><Button variant="secondary" onClick={() => navigate('/activity')}>History</Button></div>
    </SurfaceCard>
    <section className="flex flex-col gap-space-sm" aria-labelledby="market">
      <h2 id="market" data-tour="market" className="text-headline-sm font-semibold">Market snapshot</h2>
      {equities.filter(e => e.isActive).slice(0, 3).map(e => <button key={e.ticker} onClick={() => navigate(`/stocks/${e.ticker}`)}
        className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-surface-container-lowest p-3 text-left hover:bg-surface-container-low">
        <AssetIdentity ticker={e.ticker} name={e.name} size="compact" />
        <div className="shrink-0 text-right">
          <p className="text-body-sm font-semibold tabular-nums">{idr(e.priceIdr)}</p>
          <PriceChangeIndicator percent={e.dailyChangePercent} />
        </div>
      </button>)}
      <Button variant="secondary" onClick={() => navigate('/market')}>Explore all equities</Button>
    </section>
    <section className="flex flex-col gap-space-sm" aria-labelledby="holdings">
      <div data-tour="holdings" className="flex items-center justify-between gap-2">
        <h2 id="holdings" className="text-headline-sm font-semibold">Your holdings</h2>
        <Button variant="ghost" size="compact" onClick={() => navigate('/portfolio')}>View all</Button>
      </div>
      {holdings.map(({ holding, equity, value }) => <HoldingCard key={holding.ticker} variant="compact" onPress={() => navigate(`/stocks/${holding.ticker}`)}
        holding={{ ticker: holding.ticker, name: equity.name, marketValueIdr: value, units: holding.microUnits / 1e6, unitsLabel: "Tokens", averagePriceIdr: averagePrice(holding.costIdr, holding.microUnits),
          unrealizedGainIdr: value - holding.costIdr, gainPercent: holding.costIdr ? (value - holding.costIdr) / holding.costIdr * 100 : 0 }} />)}
      {!holdings.length && <p className="text-body-md text-on-surface-variant">Your holdings will appear here after your first purchase.</p>}
    </section>
    <section className="flex flex-col gap-space-sm" aria-labelledby="recent-activity">
      <h2 id="recent-activity" data-tour="recent-activity" className="text-headline-sm font-semibold">Recent activity</h2>
      {state.orders.slice(0, 3).map(order => <ActivityRow key={order.id} order={order} onOpen={() => navigate(`/transactions/${order.id}`)} />)}
      {!state.orders.length && <p className="text-body-md text-on-surface-variant">No transactions yet.</p>}
    </section>
    {session && <HomeTutorial key={session.user.id} userId={session.user.id} completed={Boolean(state.profile.tutorialComplete)} onComplete={completeTutorial} replay={replay} />}
  </DemoPage>
}
