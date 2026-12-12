/** Typed functions for every backend endpoint. */
import { request } from './client'
import type { Booking, EventInput, EventItem, User } from './types'

export const authApi = {
  register: (name: string, email: string, password: string) =>
    request<User>('/api/auth/register', { method: 'POST', body: { name, email, password } }),
  login: (email: string, password: string) =>
    request<{ access_token: string }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    }),
  me: () => request<User>('/api/auth/me'),
}

export const eventsApi = {
  list: () => request<EventItem[]>('/api/events'),
  search: (params: URLSearchParams) => request<EventItem[]>(`/api/events/search?${params}`),
  create: (input: EventInput) => request<EventItem>('/api/events', { method: 'POST', body: input }),
  update: (id: number, input: Partial<EventInput>) =>
    request<EventItem>(`/api/events/${id}`, { method: 'PUT', body: input }),
  remove: (id: number) => request<void>(`/api/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) =>
    request<EventItem>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats } }),
  book: (id: number, tickets: number) =>
    request<Booking>(`/api/events/${id}/book`, { method: 'POST', body: { tickets } }),
}

export const bookingsApi = {
  mine: () => request<Booking[]>('/api/bookings/me'),
  cancel: (id: number) => request<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' }),
}
