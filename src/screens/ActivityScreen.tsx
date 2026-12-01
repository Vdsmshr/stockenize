import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { Button, NoticePanel, SurfaceCard } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { transactionService } from '../services/transaction.service'
import { friendlyError } from '../services/errors'
import type { Row } from '../types/database.types'
import { idr } from '../utils/finance'

export function ActivityScreen() {
  const { session }=useAuth()
  const userId=session!.user.id
  const navigate=useNavigate()
  const [page,setPage]=useState(0)
  const [status,setStatus]=useState('all')
  const [ascending,setAscending]=useState(false)
  const [revision,setRevision]=useState(0)
  const [result,setResult]=useState<{rows:Row<'transactions'>[];count:number;error:string;loading:boolean}>({rows:[],count:0,error:'',loading:true})
  useEffect(()=>{
    let active=true
    queueMicrotask(()=>{if(active)setResult(s=>({...s,loading:true,error:''}))})
    void transactionService.list(userId,page,status,ascending).then(data=>{if(active)setResult({...data,error:'',loading:false})}).catch(err=>{if(active)setResult({rows:[],count:0,error:friendlyError(err),loading:false})})
    return()=>{active=false}
  },[userId,page,status,ascending,revision])
  return <DemoPage title="Transaction history" tab="activity"><p className="text-body-md text-on-surface-variant">Database-backed simulated transactions.</p><div className="flex flex-wrap gap-space-md"><label className="text-body-md">Status<select value={status} onChange={e=>{setStatus(e.target.value);setPage(0)}} className="ml-space-sm rounded-md bg-surface-container p-space-sm"><option value="all">All</option><option value="completed">Completed</option><option value="failed">Failed</option><option value="pending">Pending</option></select></label><Button variant="secondary" size="compact" onClick={()=>{setAscending(v=>!v);setPage(0)}}>{ascending?'Oldest first':'Newest first'}</Button></div>{result.loading?<p role="status">Loading transactions…</p>:result.error?<NoticePanel variant="error" action={<Button onClick={()=>setRevision(v=>v+1)}>Retry</Button>}>{result.error}</NoticePanel>:<>{result.rows.map(t=><button key={t.id} onClick={()=>navigate(`/transactions/${t.id}`)} className="rounded-lg text-left"><SurfaceCard><div className="flex flex-wrap justify-between gap-space-sm"><span className="font-semibold text-body-md">{t.description}</span><span className="text-body-md tabular-nums">{idr(Number(t.amount))}</span></div><p className="mt-space-sm text-body-sm text-on-surface-variant">{t.status} · {new Date(t.created_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})}</p></SurfaceCard></button>)}{!result.rows.length&&<NoticePanel title="No transactions">Try a different filter or make a simulated purchase.</NoticePanel>}<div className="flex items-center justify-between gap-space-sm"><Button variant="secondary" disabled={!page} onClick={()=>setPage(v=>v-1)}>Previous</Button><span className="text-body-sm">Page {page+1} · {result.count} records</span><Button variant="secondary" disabled={(page+1)*20>=result.count} onClick={()=>setPage(v=>v+1)}>Next</Button></div></>}<Button variant="secondary" onClick={()=>navigate('/market')}>Explore market</Button></DemoPage>
}
