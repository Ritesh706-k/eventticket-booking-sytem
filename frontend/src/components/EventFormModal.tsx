import { useState, type FormEvent } from 'react'
import { eventsApi } from '../api'
import type { EventItem } from '../api/types'
import { CATEGORIES } from '../lib/categories'
import { initialValues, toCreatePayload, toUpdatePayload, type EventFormValues } from '../lib/eventForm'
import { useSubmit } from '../lib/useSubmit'
import { Field } from './Field'
import { Modal } from './Modal'

interface Props {
  event?: EventItem // present when editing
  onClose: () => void
  onSaved: (message: string) => void
}

export function EventFormModal({ event, onClose, onSaved }: Props) {
  const [values, setValues] = useState(() => initialValues(event))
  const { busy, error, run } = useSubmit()
  const categories = [...new Set<string>([...CATEGORIES, values.category])]
  const bind = (key: keyof EventFormValues) => ({
    value: values[key],
    required: true,
    onChange: (e: { target: { value: string } }) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    run(async () => {
      if (!event) {
        await eventsApi.create(toCreatePayload(values))
        return onSaved('Event added')
      }
      const changes = toUpdatePayload(values, event)
      if (Object.keys(changes).length === 0) return onClose()
      await eventsApi.update(event.id, changes)
      onSaved('Event updated')
    })
  }

  return (
    <Modal title={event ? `Edit ${event.name}` : 'Add event'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Event code" maxLength={50} {...bind('code')} />
        <Field label="Name" maxLength={200} {...bind('name')} />
        <Field label="Venue" maxLength={200} {...bind('venue')} />
        <label className="label">
          Category
          <select className="input" {...bind('category')}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <Field label="Date and time" type="datetime-local" {...bind('startsAt')} />
        <Field label="Ticket price (₹)" type="number" min={0} step="0.01" {...bind('price')} />
        {!event && <Field label="Seats available" type="number" min={0} step={1} {...bind('seats')} />}
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Saving…' : 'Save event'}
        </button>
      </form>
    </Modal>
  )
}
