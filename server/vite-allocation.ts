import type { Connect, Plugin } from 'vite'
import { allocationRequest } from '../api/allocation.ts'

export function allocationMiddleware(env: Record<string, string | undefined>): Plugin {
  const handle: Connect.NextHandleFunction = (incoming, outgoing, next) => {
    if (incoming.url?.split('?')[0] !== '/api/allocation') return next()
    void (async () => {
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of incoming) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
        size += buffer.length
        if (size > 4096) {
          outgoing.writeHead(413).end()
          return
        }
        chunks.push(buffer)
      }
      const method = incoming.method ?? 'GET'
      const req = new Request(`http://${incoming.headers.host ?? 'localhost'}/api/allocation`, {
        method, headers: { authorization: incoming.headers.authorization ?? '' },
        ...(method === 'POST' ? { body: Buffer.concat(chunks).toString('utf8') } : {}),
      })
      const response = await allocationRequest(req, env)
      outgoing.writeHead(response.status, Object.fromEntries(response.headers))
      outgoing.end(await response.text())
    })().catch(next)
  }
  return {
    name: 'stockenize-local-allocation',
    configureServer: server => { server.middlewares.use(handle) },
    configurePreviewServer: server => { server.middlewares.use(handle) },
  }
}
