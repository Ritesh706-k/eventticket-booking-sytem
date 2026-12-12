import { describe, expect, it, vi } from 'vitest'
import { ApiError, onAuthExpired, request, tokenStore } from './client'

const respond = (status: number, body?: unknown) =>
  vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  )

describe('request', () => {
  it('sends JSON and the bearer token', async () => {
    const fetchMock = respond(200, { ok: true })
    vi.stubGlobal('fetch', fetchMock)
    tokenStore.set('abc')
    await request('/api/x', { method: 'POST', body: { a: 1 } })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/x')
    expect(init.headers.Authorization).toBe('Bearer abc')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.body).toBe('{"a":1}')
  })

  it('throws ApiError carrying the server message', async () => {
    vi.stubGlobal('fetch', respond(409, { detail: 'An event with this code already exists' }))
    await expect(request('/api/x')).rejects.toMatchObject({
      status: 409,
      message: 'An event with this code already exists',
    })
  })

  it('returns undefined for 204', async () => {
    vi.stubGlobal('fetch', respond(204))
    await expect(request('/api/x', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('explains network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('boom')))
    await expect(request('/api/x')).rejects.toThrow(/cannot reach the server/i)
  })

  it('clears the token and notifies when a logged-in request gets 401', async () => {
    vi.stubGlobal('fetch', respond(401, { detail: 'Invalid or expired token' }))
    tokenStore.set('old')
    const listener = vi.fn()
    const off = onAuthExpired(listener)
    await expect(request('/api/x')).rejects.toBeInstanceOf(ApiError)
    off()
    expect(tokenStore.get()).toBeNull()
    expect(listener).toHaveBeenCalled()
  })

  it('does not treat a failed login as an expired session', async () => {
    vi.stubGlobal('fetch', respond(401, { detail: 'Invalid email or password' }))
    const listener = vi.fn()
    const off = onAuthExpired(listener)
    await expect(request('/api/auth/login', { method: 'POST', body: {} })).rejects.toThrow(
      'Invalid email or password',
    )
    off()
    expect(listener).not.toHaveBeenCalled()
  })
})
