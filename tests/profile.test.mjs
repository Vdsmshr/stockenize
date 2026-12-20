import test from 'node:test'
import assert from 'node:assert/strict'
import { createTestDatabase } from '../scripts/database-harness.mjs'

test('profile RPC updates only the current account and rolls back invalid preferences', async () => {
  const db = await createTestDatabase()
  const user = '10000000-0000-4000-8000-000000000001'
  const other = '10000000-0000-4000-8000-000000000002'
  try {
    await db.query('insert into auth.users (id) values ($1), ($2)', [user, other])
    await db.exec('set role anon')
    await assert.rejects(db.query("select public.update_investor_profile('Should fail', 'individual', 'moderate', true)"), /permission denied/)
    await db.exec('reset role; set role authenticated')
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user])
    await db.query("select public.update_investor_profile('  Gabriel  ', 'individual', 'moderate', true)")
    await assert.rejects(db.query("select public.update_investor_profile('Wrong name', 'invalid', 'moderate', true)"), /check constraint/)
    assert.equal((await db.query('select full_name from public.profiles')).rows[0].full_name, 'Gabriel')
    await db.query("select public.update_investor_profile('Gabriel', 'individual', 'moderate', false)")
    assert.equal((await db.query('select onboarding_completed from public.investor_profiles')).rows[0].onboarding_completed, true)
    await db.exec('reset role')
    assert.equal((await db.query('select full_name from public.profiles where id = $1', [other])).rows[0].full_name, 'Investor')
  } finally {
    await db.close()
  }
})
