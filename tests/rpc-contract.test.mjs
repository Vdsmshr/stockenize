import test from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import { createOrderService } from '../src/services/order.api.ts'

test('real SDK requests object representation for composite RPCs and scalar JSON for quotes',async()=>{
  Object.defineProperty(navigator,'onLine',{value:true,configurable:true})
  const calls=[]
  const client=createClient('https://rpc-contract.example.supabase.co','sb_publishable_test_only',{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(url,options)=>{
      const name=new URL(url).pathname.split('/').at(-1),headers=new Headers(options.headers)
      calls.push({name,accept:headers.get('Accept'),body:JSON.parse(options.body)})
      if(name==='quote_purchase')return new Response(JSON.stringify({subtotal:100000,unit_price:8750,fee:500,total_amount:100500,quantity:11.428571}),{headers:{'Content-Type':'application/json'}})
      const row={id:'returned-server-transaction',status:name==='execute_transaction'?'completed':'pending'}
      return new Response(JSON.stringify(headers.get('Accept')==='application/vnd.pgrst.object+json'?row:[row]),{headers:{'Content-Type':'application/json'}})
    }},
  })
  const api=createOrderService(()=>client)
  assert.equal((await api.quote('BBCA',100000)).microUnits,11428571)
  const command={id:'10000000-0000-4000-8000-000000000001',kind:'buy',ticker:'BBCA',amountIdr:100000,method:'cash-wallet',outcome:'success'}
  assert.equal((await api.create(command)).id,'returned-server-transaction')
  assert.equal((await api.create({...command,kind:'top-up',method:'bca-va'})).id,'returned-server-transaction')
  assert.equal((await api.execute('returned-server-transaction')).status,'completed')
  for(const call of calls.filter(c=>c.name!=='quote_purchase'))assert.equal(call.accept,'application/vnd.pgrst.object+json')
  assert.deepEqual(Object.keys(calls[1].body).sort(),['p_amount','p_idempotency_key','p_simulate_failure','p_symbol'])
  assert.equal('p_fee' in calls[1].body,false)
  await client.auth.signOut({scope:'local'})
})
