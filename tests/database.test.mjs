import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createTestDatabase } from '../scripts/database-harness.mjs'

test('PostgreSQL schema, ownership isolation, funding and atomic investment SQL', async t => {
  const db=await createTestDatabase()
  try {
    for(const file of ['schema_test','rls_test','wallet_test','transactions_test']) {
      await t.test(file,async()=>{try { await db.exec(readFileSync(`supabase/tests/${file}.sql`,'utf8')) } catch(error) { await db.exec('rollback; reset role'); throw error }})
    }
    await t.test('reference seed is safe to rerun',async()=>{await db.exec(readFileSync('supabase/seed.sql','utf8'));assert.equal((await db.query('select count(*)::int as count from public.equities')).rows[0].count,4)})
    await t.test('queued duplicate and competing purchase requests cannot replay or overspend', async()=>{
      await db.exec(`insert into auth.users(id) values('00000000-0000-4000-8000-000000000003'); update public.app_settings set value='true' where key='demo_enabled'; update public.investor_profiles set onboarding_completed=true; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false)`)
      const credit=(await db.query(`select id from public.create_demo_top_up(150000,'bca-va','10000000-0000-4000-8000-000000000001')`)).rows[0].id
      await db.query('select public.execute_transaction($1)',[credit])
      const requests=await Promise.all([1,2].map(()=>db.query(`select id from public.create_purchase_order('BBCA',100000,'10000000-0000-4000-8000-000000000002')`)))
      assert.equal(requests[0].rows[0].id,requests[1].rows[0].id)
      const other=(await db.query(`select id from public.create_purchase_order('BBCA',100000,'10000000-0000-4000-8000-000000000003')`)).rows[0].id
      const id=requests[0].rows[0].id
      await Promise.all([id,id,other].map(id=>db.query('select public.execute_transaction($1)',[id])))
      assert.equal(Number((await db.query('select balance from public.wallets')).rows[0].balance),49500)
      assert.equal((await db.query("select count(*)::int as count from public.transactions where transaction_type='purchase' and status='completed'")).rows[0].count,1)
      assert.equal((await db.query('select count(*)::int as count from public.wallet_ledger')).rows[0].count,2)
      await db.exec('reset role')
    })
    await t.test('targeted existing-user backfill restores missing preferences without overwriting money or roles',async()=>{
      const user='00000000-0000-4000-8000-000000000003'
      await db.query("update public.user_roles set role='admin' where user_id=$1",[user])
      await db.query('delete from public.investor_profiles where user_id=$1',[user])
      await db.exec(readFileSync('supabase/backfill-reviewed-user.sql','utf8').replace('<REVIEWED_AUTH_USER_UUID>',user))
      assert.equal((await db.query('select role from public.user_roles where user_id=$1',[user])).rows[0].role,'admin')
      assert.equal(Number((await db.query('select balance from public.wallets where user_id=$1',[user])).rows[0].balance),49500)
      assert.equal((await db.query('select onboarding_completed from public.investor_profiles where user_id=$1',[user])).rows[0].onboarding_completed,false)
    })
  } finally {await db.close()}
})
test('generated setup.sql executes as a complete fresh install',async()=>{const db=await createTestDatabase({consolidated:true});try{assert.equal((await db.query('select count(*)::int as count from public.equities')).rows[0].count,4)}finally{await db.close()}})
