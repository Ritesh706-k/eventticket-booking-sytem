/** Small fetch wrapper: JSON in/out, bearer token, readable errors, session expiry. */

const TOKEN_KEY = 'stagepass.token'
const EXPIRED_EVENT = 'auth:expired'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function onAuthExpired(listener: () => void): () => void {
  window.addEventListener(EXPIRED_EVENT, listener)
  return () => window.removeEventListener(EXPIRED_EVENT, listener)
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
}

export async function request<T>(path: string, { method = 'GET', body }: Options = {}): Promise<T> {
  const token = tokenStore.get()
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?')
  }

  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    // A 401 only means "session expired" if we actually sent a token.
    if (response.status === 401 && token) {
      tokenStore.clear()
      window.dispatchEvent(new Event(EXPIRED_EVENT))
    }
    throw new ApiError(response.status, data?.detail ?? `Request failed (${response.status})`)
  }
  return data as T
}
