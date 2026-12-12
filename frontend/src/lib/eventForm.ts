/** Translate between the admin form's text fields and the API's event payloads. */
import type { EventInput, EventItem } from '../api/types'

export interface EventFormValues {
  code: string
  name: string
  venue: string
  category: string
  startsAt: string // value of <input type="datetime-local">, in local time
  price: string
  seats: string
}

/** ISO instant -> "yyyy-mm-ddThh:mm" in the browser's timezone. */
export function toLocalInput(iso: string): string {
  const date = new Date(iso)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

export function initialValues(event?: EventItem): EventFormValues {
  return {
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? 'concert',
    startsAt: event ? toLocalInput(event.starts_at) : '',
    price: event ? String(event.price) : '',
    seats: '',
  }
}

export function toCreatePayload(v: EventFormValues): EventInput {
  return {
    code: v.code,
    name: v.name,
    venue: v.venue,
    category: v.category,
    starts_at: new Date(v.startsAt).toISOString(),
    price: Number(v.price),
    seats_available: Number(v.seats),
  }
}

/** Only what the admin actually changed, so untouched values (e.g. seconds) are preserved. */
export function toUpdatePayload(v: EventFormValues, event: EventItem): Partial<EventInput> {
  const before = initialValues(event)
  const changes: Partial<EventInput> = {}
  if (v.code !== before.code) changes.code = v.code
  if (v.name !== before.name) changes.name = v.name
  if (v.venue !== before.venue) changes.venue = v.venue
  if (v.category !== before.category) changes.category = v.category
  if (v.startsAt !== before.startsAt) changes.starts_at = new Date(v.startsAt).toISOString()
  if (v.price !== before.price) changes.price = Number(v.price)
  return changes
}
