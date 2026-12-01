import test from 'node:test'
import assert from 'node:assert/strict'
import { quote, validAmount, validPurchaseAmount, MAX_INVESTMENT, positionValue, averagePrice, idr } from '../src/utils/finance.ts'
import { enqueue, settle, parseStored } from '../src/utils/ledger.ts'

const initial = () => ({ version: 1, authenticated: true, profile: { alias: 'Test Investor', risk: 'moderate', investorType: 'individual', complete: true }, cashIdr: 1500000, holdings: [], orders: [] })
const order = (extra = {}) => ({ id: 'order-1', kind: 'buy', ticker: 'BBCA', amountIdr: 100000, priceIdr: 8750, feeIdr: 500, microUnits: 11428571, method: 'cash-wallet', outcome: 'success', status: 'pending', createdAt: '2026-12-01T00:00:00.000Z', ...extra })
test('normalized share/token quote, fee ceiling and valuation', () => {
  assert.deepEqual(quote(100000, 8750), { feeIdr: 500, totalIdr: 100500, microUnits: 11428571 })
  assert.equal(quote(10001, 8750).feeIdr, 51)
  assert.equal(positionValue(11428571, 8750), 100000)
  assert.equal(averagePrice(17500, 2000000), 8750)
  assert.match(idr(100000), /100\.000/)
})
test('invalid financial inputs rejected including NaN, decimals and overflow', () => {
  for (const value of [NaN, Infinity, -1, 0, 9999, 10000.5, 100000001]) { assert.equal(validAmount(value), false); assert.throws(() => quote(value, 8750)) }
  assert.throws(() => quote(10000, 0))
})
test('largest purchase including fees fits wallet cap; larger purchases are rejected', () => {
  assert.equal(MAX_INVESTMENT, 99502487)
  assert.equal(quote(MAX_INVESTMENT, 8750).totalIdr, 100000000)
  assert.equal(validPurchaseAmount(MAX_INVESTMENT + 1), false)
  assert.throws(() => quote(MAX_INVESTMENT + 1, 8750))
  const state = initial(); assert.equal(enqueue(state, order({ amountIdr: 100000000 })), state)
})
test('successful buy debits once, allocates once and preserves original state', () => {
  const seed = initial(); const queued = enqueue(seed, order()); const result = settle(queued, 'order-1')
  assert.equal(seed.orders.length, 0); assert.equal(result.cashIdr, 1399500)
  assert.deepEqual(result.holdings, [{ ticker: 'BBCA', microUnits: 11428571, costIdr: 100000 }])
  assert.equal(settle(result, 'order-1'), result)
  assert.equal(enqueue(result, order()), result)
})
test('weighted acquisition cost combines sequential purchases', () => {
  let state = settle(enqueue(initial(), order()), 'order-1')
  state = settle(enqueue(state, order({ id: 'order-2' })), 'order-2')
  assert.equal(state.holdings[0].microUnits, 22857142); assert.equal(state.holdings[0].costIdr, 200000)
  assert.equal(state.cashIdr, 1299000)
})
test('failed orders and insufficient cash never change cash or holdings', () => {
  for (const state of [initial(), { ...initial(), cashIdr: 75000 }]) {
    const result = settle(enqueue(state, order({ outcome: state.cashIdr === 75000 ? 'success' : 'failed' })), 'order-1')
    assert.equal(result.cashIdr, state.cashIdr); assert.deepEqual(result.holdings, [])
    assert.equal(result.orders[0].status, 'failed')
  }
})
test('top-up credits once, failure and wallet overflow credit nothing', () => {
  const topup = order({ kind: 'top-up', ticker: undefined, microUnits: 0, priceIdr: 0, feeIdr: 0, method: 'bca-va' })
  const result = settle(enqueue(initial(), topup), 'order-1')
  assert.equal(result.cashIdr, 1600000); assert.equal(settle(result, 'order-1'), result)
  assert.equal(settle(enqueue(initial(), { ...topup, outcome: 'failed' }), 'order-1').cashIdr, 1500000)
  assert.equal(settle(enqueue({ ...initial(), cashIdr: 100000000 }, topup), 'order-1').cashIdr, 100000000)
})
test('reject malformed and parallel orders, signed out and incomplete sessions', () => {
  for (const invalid of [order({ amountIdr: -1 }), order({ feeIdr: 0 }), order({ microUnits: 1 }), order({ method: 'unknown' }), order({ id: '' })]) { const s = initial(); assert.equal(enqueue(s, invalid), s) }
  const queued = enqueue(initial(), order()); assert.equal(enqueue(queued, order({ id: 'parallel' })), queued)
  for (const s of [{ ...initial(), authenticated: false }, { ...initial(), profile: { ...initial().profile, complete: false } }]) assert.equal(enqueue(s, order()), s)
})
test('versioned persistence roundtrip and pending transaction recovery', () => {
  const queued = enqueue(initial(), order()); assert.deepEqual(parseStored(JSON.stringify(queued)), queued)
  assert.equal(settle(parseStored(JSON.stringify(queued)), 'order-1').cashIdr, 1399500)
  const done = settle(queued, 'order-1'); const restored = parseStored(JSON.stringify(done)); assert.equal(settle(restored, 'order-1'), restored)
})
test('corrupt, unknown-schema and malformed persisted data falls back safely', () => {
  for (const raw of [null, '{', '{}', 'null', JSON.stringify({ ...initial(), version: 2 }), JSON.stringify({ ...initial(), cashIdr: -1 }), JSON.stringify({ ...initial(), holdings: [{ ticker: 'NOPE', microUnits: 1, costIdr: 1 }] }), JSON.stringify({ ...initial(), orders: [order(), order()] })]) assert.equal(parseStored(raw), null)
})
test('unknown persisted fields are discarded', () => {
  const result = parseStored(JSON.stringify({ ...initial(), password: 'must disappear', profile: { ...initial().profile, email: 'discard@example.com' } }))
  assert.equal('password' in result, false); assert.equal('email' in result.profile, false)
})
test('array-shaped enums cannot masquerade as ticker, method, profile or status strings', () => {
  for (const value of [
    { ...initial(), holdings: [{ ticker: ['BBCA'], microUnits: 1, costIdr: 1 }] },
    { ...initial(), profile: { ...initial().profile, risk: ['moderate'] } },
    { ...initial(), profile: { ...initial().profile, investorType: ['individual'] } },
    { ...initial(), orders: [order({ status: ['pending'] })] },
    { ...initial(), orders: [order({ outcome: ['success'] })] },
    { ...initial(), orders: [order({ kind: 'top-up', ticker: undefined, priceIdr: 0, microUnits: 0, feeIdr: 0, method: ['bca-va'] })] },
  ]) assert.equal(parseStored(JSON.stringify(value)), null)
  const seed = initial()
  assert.equal(enqueue(seed, order({ ticker: ['BBCA'] })), seed)
})
