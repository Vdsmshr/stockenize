/** Opaque intent key only, never an offline queue or a stored wallet snapshot. */
const pendingKeys = new Map<string,string>()
export function requestKey(userId: string, intent: string) {
  const key = `stockenize-intent:${userId}:${intent}`
  let id: string
  try { id = pendingKeys.get(key) ?? sessionStorage.getItem(key) ?? crypto.randomUUID(); sessionStorage.setItem(key,id) }
  catch { id = pendingKeys.get(key) ?? crypto.randomUUID() }
  pendingKeys.set(key,id)
  return { id, complete: () => { pendingKeys.delete(key); try { sessionStorage.removeItem(key) } catch { /* Storage unavailable. */ } } }
}
export function clearRequestKeys() {
  pendingKeys.clear()
  try { for (const key of Object.keys(sessionStorage)) if (key.startsWith('stockenize-intent:')) sessionStorage.removeItem(key) } catch { /* Storage unavailable. */ }
}
