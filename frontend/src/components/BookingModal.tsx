import { useState } from 'react'
import { eventsApi } from '../api'
import type { EventItem } from '../api/types'
import { formatDateTime, formatMoney } from '../lib/format'
import { ticketError } from '../lib/rules'
import { useSubmit } from '../lib/useSubmit'
import { Icon } from './Icon'
import { Modal } from './Modal'

interface Props {
  event: EventItem
  onClose: () => void
  onBooked: (tickets: number) => void
  onRejected: () => void
}

export function BookingModal({ event, onClose, onBooked, onRejected }: Props) {
  // Kept as text so the user can clear and retype the field.
  const [quantity, setQuantity] = useState('1')
  const tickets = Number(quantity)
  const invalid = ticketError(tickets, event.seats_available)
  const { busy, error, run } = useSubmit()

  const confirm = () =>
    run(async () => {
      try {
        await eventsApi.book(event.id, tickets)
      } catch (e) {
        onRejected() // seat counts may have changed; refresh the list behind the dialog
        throw e
      }
      onBooked(tickets)
    })

  const step = (by: number) => setQuantity(String(Math.trunc(tickets || 0) + by))

  return (
    <Modal title={`Book: ${event.name}`} onClose={onClose}>
      <p className="text-sm text-slate-600">
        {event.venue} · {formatDateTime(event.starts_at)}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Price per ticket: {formatMoney(event.price)} · {event.seats_available} available
      </p>

      <div className="mt-5 flex items-center justify-center gap-2 rounded-md bg-slate-50 py-4">
        <button type="button" aria-label="Fewer tickets" className="btn-secondary w-10 px-0"
          disabled={tickets <= 1} onClick={() => step(-1)}>
          <Icon name="minus" />
        </button>
        <input aria-label="Number of tickets" type="number" min={1} max={event.seats_available}
          className="input mt-0 w-24 text-center text-lg font-semibold" value={quantity}
          onChange={(e) => setQuantity(e.target.value)} />
        <button type="button" aria-label="More tickets" className="btn-secondary w-10 px-0"
          disabled={tickets >= event.seats_available} onClick={() => step(1)}>
          <Icon name="plus" />
        </button>
      </div>

      {invalid && <p className="mt-3 text-center text-sm text-rose-600">{invalid}</p>}

      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-sm text-slate-500">Total</span>
        <span className="text-2xl font-semibold text-ink tabular-nums">
          {invalid ? '—' : formatMoney(tickets * event.price)}
        </span>
      </div>

      {error && (
        <p role="alert" className="alert mt-3">
          {error}
        </p>
      )}

      <button type="button" className="btn-primary mt-4 w-full" disabled={busy || invalid !== null}
        onClick={confirm}>
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
    </Modal>
  )
}
