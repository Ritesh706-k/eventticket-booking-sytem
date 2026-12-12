/** Tiny in-test backend: map "METHOD /path" to a response and record the calls. */
import { vi } from 'vitest'

export type Handler = (body: any, url: URL) => [status: number, data?: unknown]

export function fakeApi(routes: Record<string, Handler>) {
  const calls: { key: string; body: any; url: URL }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const url = new URL(input, 'http://test')
      const key = `${init.method ?? 'GET'} ${url.pathname}`
      const body = init.body ? JSON.parse(init.body as string) : undefined
      calls.push({ key, body, url })
      const handler = routes[key]
      const [status, data] = handler ? handler(body, url) : [404, { detail: `no route ${key}` }]
      return new Response(status === 204 ? null : JSON.stringify(data), { status })
    }),
  )
  return calls
}

export const USER = { id: 2, name: 'Asha', email: 'asha@example.com', role: 'user' }
export const ADMIN = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' }

export function makeEvent(over: Record<string, unknown> = {}) {
  return {
    id: 1,
    code: 'CON-1',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    starts_at: new Date(Date.now() + 10 * 86_400_000).toISOString(),
    price: 500,
    seats_available: 20,
    ...over,
  }
}
