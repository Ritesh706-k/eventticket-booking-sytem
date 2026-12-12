/** Client-side mirror of the booking rules, for friendly UI. The server stays authoritative. */
export type EventState = 'bookable' | 'sold_out' | 'started'

export function eventState(
  event: { seats_available: number; starts_at: string },
  now: Date = new Date(),
): EventState {
  if (new Date(event.starts_at) <= now) return 'started'
  if (event.seats_available <= 0) return 'sold_out'
  return 'bookable'
}

export function ticketError(tickets: number, available: number): string | null {
  if (!Number.isInteger(tickets) || tickets < 1) return 'Enter a whole number of at least 1.'
  if (tickets > available) return `Only ${available} seat(s) left.`
  return null
}
