const key = 'stockenize:recovery-user'

export function rememberRecovery(userId: string) {
  try { sessionStorage.setItem(key, userId) } catch { /* storage can be unavailable */ }
}

export function hasRecovery(userId: string) {
  try { return sessionStorage.getItem(key) === userId } catch { return false }
}

export function clearRecovery() {
  try { sessionStorage.removeItem(key) } catch { /* storage can be unavailable */ }
}
