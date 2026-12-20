export const introKey = 'stockenize:intro-complete'

export function hasCompleted(key: string) {
  try { return localStorage.getItem(key) === '1' } catch { return false }
}

export function complete(key: string) {
  try { localStorage.setItem(key, '1') } catch { /* storage can be unavailable */ }
}
