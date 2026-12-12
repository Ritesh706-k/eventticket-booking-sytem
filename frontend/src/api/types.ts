export type Role = 'user' | 'admin'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface EventItem {
  id: number
  code: string
  name: string
  venue: string
  category: string
  starts_at: string
  price: number
  seats_available: number
}

export interface Booking {
  id: number
  user_id: number
  event_id: number
  tickets: number
  total_price: number
  booked_at: string
  status: 'confirmed' | 'cancelled'
  event: EventItem
  can_cancel: boolean
}

export interface EventInput {
  code: string
  name: string
  venue: string
  category: string
  starts_at: string
  price: number
  seats_available: number
}
