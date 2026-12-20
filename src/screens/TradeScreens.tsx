import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { AmountPresets, AssetIdentity, Button, CurrencyInput, KeyValueSummary, NoticePanel, PaymentMethodOption, SurfaceCard } from '../components/ui'
import { useDemo } from '../context/useDemo'
import { useAuth } from '../hooks/useAuth'
import { useOnline } from '../hooks/useOnline'
import { idr, units } from '../utils/finance'
import { requestKey } from '../utils/requestKey'
import { orderService } from '../services/order.service'
import { transactionService } from '../services/transaction.service'
import { friendlyError } from '../services/errors'
import type { DemoOrder, PurchaseQuote } from '../types/runtime'

const BlockchainPurchase = lazy(() => import('../components/ui/BlockchainPurchase'))
const WalletSettings = lazy(() => import('../components/ui/WalletSettings').then(module => ({ default: module.WalletSettings })))

const presets = [50000,100000,250000,500000].map(value => ({value,label:idr(value)}))
export function BuyScreen({ phase='buy' }: { phase?: 'buy' | 'review' | 'insufficient' }) {
  const { ticker } = useParams()
  const [params] = useSearchParams()
  const { state, equities, rules, submit, busy } = useDemo()
  const { session } = useAuth()
  const online = useOnline()
  const navigate = useNavigate()
  const [amount,setAmount] = useState(params.get('amount') ?? '100000')
  const [q,setQuote] = useState<PurchaseQuote | null>(null)
  const [error,setError] = useState('')
  const [agreed,setAgreed] = useState(false)
  const [fail,setFail] = useState(false)
  const [revision,setRevision] = useState(0)
  const equity=equities.find(e=>e.ticker===ticker)
  const numeric=Number(amount)
  const maximum=Math.floor(rules.walletCap*10000/(10000+rules.feeBps))
  const minimum=Math.max(rules.minimum,equity?.minimumInvestmentIdr ?? rules.minimum)
  const valid=/^\d+$/.test(amount) && Number.isSafeInteger(numeric) && numeric>=minimum && numeric<=maximum
  useEffect(()=>{
    let active=true
    const timer=setTimeout(()=>{
      setQuote(null); setError('')
      if(valid && ticker && online) void orderService.quote(ticker,numeric).then(value=>{if(active)setQuote(value)}).catch(err=>{if(active)setError(friendlyError(err))})
    },200)
    return ()=>{active=false;clearTimeout(timer)}
  },[valid,ticker,numeric,online,revision,rules.feeBps,rules.walletCap,minimum,equity?.priceIdr])
  const currentQuote=online && q?.amountIdr===numeric ? q : null
  const suffix=`?amount=${valid ? numeric : 100000}`
  const buyUrl=`/buy/${ticker}${suffix}`
  if(!equity) return <Navigate to="/market" replace />
  if(phase!=='buy' && !valid) return <Navigate to={`/buy/${ticker}`} replace />
  const insufficient=Boolean(currentQuote && currentQuote.totalIdr>state.cashIdr)
  if(phase==='review' && insufficient) return <Navigate to={`/insufficient/${ticker}${suffix}`} replace />
  if(phase==='insufficient' && currentQuote && !insufficient) return <Navigate to={`/review/${ticker}${suffix}`} replace />
  async function confirm() {
    if(!currentQuote || !agreed || !session || busy || !online) return
    const intent=requestKey(session.user.id,`buy:${ticker}:${numeric}:${fail}:${currentQuote.priceIdr}:${currentQuote.feeIdr}`)
    setError('')
    try { const id=await submit({ id:intent.id,kind:'buy',ticker,amountIdr:numeric,method:'cash-wallet',outcome:fail?'failed':'success', quote:currentQuote }); intent.complete(); navigate(`/processing/${id}`,{replace:true}) }
    catch(err){setError(friendlyError(err))}
  }
  return <DemoPage title={phase==='buy'?'Buy fractional token':phase==='review'?'Review purchase':'Insufficient balance'} back={phase==='buy'?`/stocks/${ticker}`:buyUrl}>
    <AssetIdentity ticker={equity.ticker} name={equity.name} monogram={equity.ticker.slice(0,2)} />
    {phase==='buy' && <><NoticePanel title="Fractional investing">1 token = 1 share in this simulation. Quotes, limits and fees come from the database; final validation occurs when the order executes.</NoticePanel><AmountPresets options={presets} value={numeric} onChange={v=>setAmount(String(v))} /><CurrencyInput label="Investment amount" value={amount} onChange={e=>setAmount(e.target.value)} helperText={`Whole rupiah · ${idr(minimum)}–${idr(maximum)}`} balanceHint={`Available cash: ${idr(state.cashIdr)}`} /></>}
    {error && <NoticePanel variant="error" action={<Button variant="secondary" onClick={()=>setRevision(v=>v+1)}>Refresh quote</Button>}>{error}</NoticePanel>}
    {valid && !currentQuote && !error && online && <p role="status">Retrieving authoritative quote…</p>}
    {currentQuote && <SurfaceCard><KeyValueSummary title="Server quote" items={[{id:'price',label:'Demo price per token',value:idr(currentQuote.priceIdr)},{id:'amount',label:'Investment',value:idr(numeric)},{id:'units',label:'Allocation',value:`${units(currentQuote.microUnits)} ${ticker}`},{id:'fee',label:`Fee · ${rules.feeBps/100}% rounded up`,value:idr(currentQuote.feeIdr)},{id:'total',label:'Total debit',value:idr(currentQuote.totalIdr),emphasis:'total'}]} /></SurfaceCard>}
    {phase==='buy' && <Button disabled={!currentQuote || !online || busy} onClick={()=>navigate(insufficient?`/insufficient/${ticker}${suffix}`:`/review/${ticker}${suffix}`)}>Review purchase</Button>}
    {phase==='buy' && !valid && <NoticePanel>Enter a whole-rupiah amount within the limits above.</NoticePanel>}
    {phase==='insufficient' && currentQuote && <><NoticePanel variant="error" title="More simulated cash needed">Available snapshot {idr(state.cashIdr)}. Shortfall {idr(currentQuote.totalIdr-state.cashIdr)}. No money has been deducted.</NoticePanel>{!rules.demoEnabled && <NoticePanel>Simulated funding is disabled by the project administrator.</NoticePanel>}<Button disabled={!rules.demoEnabled || rules.walletCap-state.cashIdr-(state.reservedCashIdr ?? 0)<10000 || !online} onClick={()=>navigate(`/add-funds?resume=${ticker}&amount=${numeric}&topup=${Math.max(10000,currentQuote.totalIdr-state.cashIdr)}`)}>Add funds & return to purchase</Button>{rules.walletCap-state.cashIdr-(state.reservedCashIdr ?? 0)<10000 && <NoticePanel>The minimum top-up exceeds remaining wallet capacity. Adjust your investment.</NoticePanel>}<Button variant="secondary" onClick={()=>navigate(buyUrl)}>Adjust investment amount</Button><Button variant="ghost" onClick={()=>navigate('/market')}>Cancel & explore market</Button></>}
    {phase==='review' && <>{rules.blockchainEnabled && session && <Suspense fallback={<p role="status">Loading wallet settings...</p>}>
      <WalletSettings key={session.user.id} userId={session.user.id} title="Destination wallet" />
    </Suspense>}{!rules.blockchainEnabled && <NoticePanel title="Purchase simulation">The database rechecks price, fees and available balance at execution. A changed quote can fail safely.</NoticePanel>}<label className="flex min-h-11 items-center gap-space-sm text-body-md"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)} className="size-5 accent-primary" />I understand this is a simulated purchase.</label>{rules.demoEnabled && !rules.blockchainEnabled && <label className="flex min-h-11 items-center gap-space-sm text-body-sm"><input type="checkbox" checked={fail} onChange={e=>setFail(e.target.checked)} className="size-5 accent-primary" />Simulate a failed purchase (no debit)</label>}<Button loading={busy} disabled={!agreed || !currentQuote || !online} onClick={()=>{void confirm()}}>Confirm simulated purchase</Button><Button variant="ghost" onClick={()=>navigate(buyUrl)}>Edit order</Button></>}
  </DemoPage>
}

export function AddFundsScreen() {
  const [params]=useSearchParams()
  const { state,equities,methods,rules,submit,busy }=useDemo()
  const { session }=useAuth()
  const online=useOnline()
  const navigate=useNavigate()
  const [amount,setAmount]=useState(params.get('topup')??'100000')
  const [method,setMethod]=useState(methods[0]?.id??'')
  const [fail,setFail]=useState(false)
  const [error,setError]=useState('')
  const numeric=Number(amount)
  const resume=equities.find(e=>e.ticker===params.get('resume'))?.ticker
  const resumeAmount=Number(params.get('amount'))
  const continuation=resume && Number.isSafeInteger(resumeAmount) && resumeAmount>=rules.minimum ? `?resume=${resume}&amount=${resumeAmount}`:''
  async function pay() {
    if(!session || busy)return
    if(!/^\d+$/.test(amount) || !Number.isSafeInteger(numeric) || numeric<10000 || state.cashIdr+(state.reservedCashIdr ?? 0)+numeric>rules.walletCap){setError('Enter whole rupiah from Rp10.000 within the wallet limit.');return}
    const intent=requestKey(session.user.id,`topup:${numeric}:${method}:${fail}`)
    setError('')
    try {const id=await submit({id:intent.id,kind:'top-up',amountIdr:numeric,method,outcome:fail?'failed':'success'});intent.complete();navigate(`/processing/${id}${continuation}`,{replace:true})}
    catch(err){setError(friendlyError(err))}
  }
  return <DemoPage title="Add funds" back={continuation?`/insufficient/${resume}?amount=${resumeAmount}`:'/'}><SurfaceCard variant="tinted"><p className="text-body-md text-on-surface-variant">Available cash</p><p className="text-metric-headline font-bold tabular-nums">{idr(state.cashIdr)}</p></SurfaceCard><NoticePanel title="Simulated payment only">No bank or payment provider is contacted. Wallet cap: {idr(rules.walletCap)}.</NoticePanel>{!rules.demoEnabled && <NoticePanel variant="error">Funding is disabled in this environment. An administrator must explicitly enable simulated funding in database settings.</NoticePanel>}<form className="flex flex-col gap-space-lg" onSubmit={e=>{e.preventDefault();void pay()}}><AmountPresets options={presets} value={numeric} onChange={v=>setAmount(String(v))} /><CurrencyInput label="Top-up amount" value={amount} onChange={e=>setAmount(e.target.value)} error={error||undefined} helperText="Minimum Rp10.000 · no demo fee" /><fieldset className="flex flex-col gap-space-sm"><legend className="mb-space-sm text-body-md font-semibold">Mock payment method</legend>{methods.map(m=><PaymentMethodOption key={m.id} name="method" value={m.id} title={m.name} description="Simulation · no bank transfer instruction" checked={method===m.id} onChange={setMethod} />)}</fieldset>{!methods.length && <NoticePanel>No active payment methods are configured.</NoticePanel>}<label className="flex min-h-11 items-center gap-space-sm text-body-sm"><input type="checkbox" checked={fail} onChange={e=>setFail(e.target.checked)} className="size-5 accent-primary" />Simulate payment failure</label><Button type="submit" loading={busy} disabled={!online || !rules.demoEnabled || !method}>Simulate payment</Button></form></DemoPage>
}

export function TransactionScreen() {
  const { id }=useParams()
  const [params]=useSearchParams()
  const { state,equities,execute,refresh }=useDemo()
  const online=useOnline()
  const navigate=useNavigate()
  const [order,setOrder]=useState<DemoOrder|null>(null)
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  const [revision,setRevision]=useState(0)
  const settling = useRef(false)
  useEffect(()=>{
    let active=true
    async function load() {
      setLoading(true);setError('')
      try {
        if(!id)throw new Error('Missing ID')
        const found=await transactionService.get(id)
        if(active)setOrder(found)
      }catch(err){if(active)setError(friendlyError(err))}
      finally{if(active)setLoading(false)}
    }
    void load()
    return()=>{active=false}
  },[id,revision])
  async function settle() {
    if (!order || settling.current || !online) return
    settling.current = true
    setLoading(true)
    setError('')
    try { setOrder(await execute(order.id)) }
    catch (err) { setError(friendlyError(err)) }
    finally { settling.current = false; setLoading(false) }
  }
  const resume = params.get('resume')
  const amount = Number(params.get('amount'))
  const continuation = resume && Number.isSafeInteger(amount) && amount >= 10000
    ? `/review/${encodeURIComponent(resume)}?amount=${amount}`
    : '/portfolio'
  const pending = order?.status === 'pending'
  const success = order?.status === 'success'
  const purchase = order?.kind === 'buy'
  const allocation = order?.allocation
  const chainHash = allocation?.tx_hash ?? allocation?.submitted_tx_hash
  const title = loading && !order ? 'Processing transaction'
    : error ? 'Transaction unavailable'
    : pending ? 'Pending transaction'
    : success ? (purchase ? 'Purchase successful' : 'Funds added')
    : 'Transaction failed'

  return <DemoPage title={title} back="/activity">
    <h1 className="text-headline-md font-semibold">{title}</h1>
    {loading && !order && <p role="status">Retrieving and validating the stored transaction…</p>}
    {error && <NoticePanel variant="error" action={
      <Button onClick={() => setRevision(v => v + 1)} disabled={!online}>Retry request</Button>
    }>{error}</NoticePanel>}
    {order && <>
      {purchase && order.ticker && <AssetIdentity ticker={order.ticker} name={equities.find(e => e.ticker === order.ticker)?.name ?? order.ticker} />}
      {(!pending || order.settlementMode !== 'blockchain') && <NoticePanel variant={pending ? 'info' : success ? 'success' : 'error'}
        title={pending ? 'Awaiting execution' : success ? (allocation ? 'Allocation confirmed' : 'Simulation completed') : 'No funds applied'}>
        {pending ? 'This stored request has not completed. You can continue while online.'
          : success ? 'The database committed the transaction.'
          : 'The transaction did not change your balance or holdings.'}
        {order.failureCode && <p className="mt-space-sm">{friendlyError({ message: order.failureCode })}</p>}
      </NoticePanel>}
      <SurfaceCard>
        <KeyValueSummary title="Stored transaction" items={[
          { id: 'type', label: 'Type', value: purchase ? `Buy ${order.ticker}` : 'Add funds' },
          { id: 'status', label: 'Status', value: order.status },
          { id: 'amount', label: 'Investment / top-up', value: idr(order.amountIdr) },
          { id: 'fee', label: 'Fee', value: idr(order.feeIdr) },
          ...(purchase ? [{ id: 'units', label: 'Tokens', value: units(order.microUnits) }] : []),
          { id: 'applied', label: pending ? 'Planned amount' : 'Applied debit / credit',
            value: idr(order.status === 'failed' ? 0 : order.amountIdr + order.feeIdr) },
          { id: 'cash', label: 'Available cash', value: idr(state.cashIdr) },
          { id: 'time', label: 'Created · Jakarta', value: new Date(order.createdAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) },
        ]} />
        <p className="mt-space-lg break-all text-body-sm font-mono">Transaction ID: {order.id}</p>
      </SurfaceCard>
      {allocation && <SurfaceCard>
        <KeyValueSummary title="Test-chain allocation" items={[
          { id: 'wallet', label: 'Wallet', value: <span className="break-all">{allocation.wallet_address}</span> },
          { id: 'chain', label: 'Network', value: allocation.chain_id === 11155111 ? 'Ethereum Sepolia' : 'Local test chain' },
          { id: 'chain-status', label: 'Allocation', value: allocation.status === 'reserved' && chainHash ? 'Submitted' : allocation.status },
          { id: 'contract', label: 'Contract', value: <span className="break-all">{allocation.contract_address}</span> },
          ...(chainHash ? [{ id: 'hash', label: 'Transaction hash', value: <span className="break-all">{chainHash}</span> }] : []),
          ...(allocation.status === 'reserved' ? [{ id: 'deadline', label: 'Expires · Jakarta',
            value: new Date(allocation.deadline * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) }] : []),
          ...(allocation.block_number ? [{ id: 'block', label: 'Block', value: allocation.block_number }] : []),
        ]} />
        {chainHash && allocation.chain_id === 11155111 && <a className="mt-space-sm inline-flex min-h-11 items-center text-primary underline"
          href={`https://sepolia.etherscan.io/tx/${chainHash}`}>View Sepolia transaction</a>}
      </SurfaceCard>}
      {pending && (order.settlementMode === 'blockchain'
        ? <Suspense fallback={<p role="status">Loading test-wallet controls…</p>}>
          <BlockchainPurchase key={order.id} id={order.id} reserved={allocation?.status === 'reserved'} broadcast={Boolean(allocation?.submitted_tx_hash)} onRefresh={() => { setRevision(v => v + 1); void refresh() }} />
        </Suspense>
        : <Button loading={loading} disabled={!online} onClick={() => { void settle() }}>Execute pending simulation</Button>)}
      {success && <Button onClick={() => navigate(purchase ? '/portfolio' : continuation)}>
        {!purchase && resume ? 'Return to purchase' : 'View portfolio'}
      </Button>}
      {!pending && !success && <Button onClick={() => navigate(purchase
        ? `/buy/${order.ticker}?amount=${order.amountIdr}`
        : `/add-funds${params.size ? `?${params}` : ''}`)}>Start a new attempt</Button>}
    </>}
    <Button variant="secondary" onClick={() => { void refresh(); navigate('/activity') }}>View transaction history</Button>
  </DemoPage>
}
