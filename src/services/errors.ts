const messages: Record<string, string> = {
  AUTH_REQUIRED: 'Please sign in again.', ONBOARDING_REQUIRED: 'Complete your investor profile first.',
  INVALID_AMOUNT: 'Enter a valid whole-rupiah amount within the displayed limits.',
  AMOUNT_EXCEEDS_CAP: 'The amount including its fee exceeds the wallet limit.',
  DEMO_DISABLED: 'Simulated funding is disabled for this environment. Ask the project administrator to enable the demo environment.',
  WALLET_CAP_EXCEEDED: 'This top-up would exceed the wallet balance limit.',
  EQUITY_UNAVAILABLE: 'This equity is unavailable. Choose another equity.',
  QUOTE_CHANGED: 'The price or fee changed. Refresh the quote and review the updated total.',
  INSUFFICIENT_BALANCE: 'The wallet did not have enough available cash when this order was processed.',
  SIMULATED_FAILURE: 'The requested simulation failed as scheduled.',
  ALLOCATION_EXPIRED: 'The test-chain authorization expired before any allocation was confirmed.',
  PAYMENT_METHOD_UNAVAILABLE: 'This demo payment method is unavailable. Choose another method.',
  CANCELLED: 'The request was cancelled.',
  IDEMPOTENCY_CONFLICT: 'This submission key belongs to a different request. Start a new order.',
  ACCOUNT_NOT_INITIALIZED: 'Your account data is not initialized. Ask the project administrator to check the database setup.',
  TRANSACTION_UNAVAILABLE: 'This transaction is unavailable.',
  CONFIGURATION_REQUIRED: 'The database reference data is missing. Ask the project administrator to complete setup.',
  invalid_credentials: 'Email or password is incorrect.', email_not_confirmed: 'Verify your email before signing in.',
  user_already_exists: 'Unable to register with these details. Try signing in or resetting your password.',
  over_email_send_rate_limit: 'Too many email requests. Please wait before trying again.',
  weak_password: 'Choose a stronger password with at least eight characters.',
  signup_disabled: 'Registration is disabled for this project.',
}
export class ServiceError extends Error {}
export function friendlyError(error: unknown): string {
  if (error instanceof ServiceError) return error.message
  if (typeof error === 'object' && error) {
    const e = error as { code?: string; message?: string; status?: number }
    if (e.code && messages[e.code]) return messages[e.code]
    if (e.message && messages[e.message]) return messages[e.message]
    if (e.code === '42P01' || e.code?.startsWith('PGRST')) return 'The database API is unavailable or not installed yet. Check Supabase setup, then retry.'
    if (e.status === 429) return 'Too many requests. Please wait and try again.'
  }
  return 'Unable to reach the service or complete this request. Check your connection and try again.'
}
export function requireOnline() {
  if (!navigator.onLine) throw new ServiceError('You are offline. Reconnect and explicitly retry; financial requests are never queued.')
}
export function check<R extends { data: unknown; error: unknown }>(result: R): NonNullable<R['data']> {
  if (result.error) throw result.error
  if (result.data === null || result.data === undefined) throw new ServiceError('The service returned no data. Please retry.')
  return result.data as NonNullable<R['data']>
}
