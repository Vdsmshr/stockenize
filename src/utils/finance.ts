export const MICRO = 1_000_000
export const MAX_AMOUNT = 100_000_000
export const FEE_BPS = 50
// The largest investment whose rounded fee still fits the wallet cap.
export const MAX_INVESTMENT = Math.floor(MAX_AMOUNT * 10000 / (10000 + FEE_BPS))
export const idr = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
export const units = (micro: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 6 }).format(micro / MICRO)
export const validAmount = (amount: number, minimum = 10000) => Number.isSafeInteger(amount) && amount >= minimum && amount <= MAX_AMOUNT
export const validPurchaseAmount = (amount: number) => validAmount(amount) && amount <= MAX_INVESTMENT
export function quote(amount: number, price: number) {
  if (!validPurchaseAmount(amount) || !Number.isSafeInteger(price) || price <= 0) throw new Error('Invalid demo quote')
  const feeIdr = Math.ceil(amount * FEE_BPS / 10000)
  return { feeIdr, totalIdr: amount + feeIdr, microUnits: Math.floor(amount * MICRO / price) }
}
export function positionValue(microUnits: number, priceIdr: number) { return Math.round(microUnits * priceIdr / MICRO) }
export function averagePrice(costIdr: number, microUnits: number) { return microUnits ? costIdr * MICRO / microUnits : 0 }
