import type { Address, Hex } from 'viem'
import { requireOnline, ServiceError } from './errors.ts'

export async function allocationAction(token: string, id: string | undefined,
  action: 'details' | 'challenge' | 'reserve' | 'reconcile' | 'sync',
  proof?: { address: Address; signature?: Hex; nonce?: string; expires?: number }) {
  requireOnline()
  const response = await fetch('/api/allocation', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(45000),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, id, ...proof }),
  })
  const result: { status?: string; error?: string; chainId?: number; contract?: string; message?: string;
    nonce?: string; expires?: number } = await response.json().catch(() => ({}))
  if (!response.ok) throw new ServiceError(result.error ?? 'The test-chain service is unavailable. Check the deployment configuration.')
  return result
}

