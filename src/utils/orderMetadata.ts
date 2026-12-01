/** Called only by explicit submission events, never during rendering. */
export function orderMetadata() { return { id: crypto.randomUUID(), createdAt: new Date().toISOString() } }
