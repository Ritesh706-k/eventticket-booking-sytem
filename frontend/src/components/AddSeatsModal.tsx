import { useState, type FormEvent } from 'react'
import { eventsApi } from '../api'
import type { EventItem } from '../api/types'
import { useSubmit } from '../lib/useSubmit'
import { Field } from './Field'
import { Modal } from './Modal'

interface Props {
  event: EventItem
  onClose: () => void
  onSaved: (message: string) => void
}

export function AddSeatsModal({ event, onClose, onSaved }: Props) {
  const [seats, setSeats] = useState('')
  const { busy, error, run } = useSubmit()

  function submit(e: FormEvent) {
    e.preventDefault()
    run(async () => {
      await eventsApi.addSeats(event.id, Number(seats))
      onSaved(`Added ${seats} seats to ${event.name}`)
    })
  }

  return (
    <Modal title={`Add seats: ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-slate-500">Currently {event.seats_available} seats available.</p>
        <Field label="Seats to add" type="number" min={1} step={1} required value={seats}
          onChange={(e) => setSeats(e.target.value)} />
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          Add
        </button>
      </form>
    </Modal>
  )
}
