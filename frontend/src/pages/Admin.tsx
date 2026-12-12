import { useCallback, useState } from 'react'
import { eventsApi } from '../api'
import type { EventItem } from '../api/types'
import { AddSeatsModal } from '../components/AddSeatsModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EventFormModal } from '../components/EventFormModal'
import { Icon } from '../components/Icon'
import { Spinner } from '../components/Spinner'
import { EmptyState, ErrorBanner } from '../components/States'
import { useToast } from '../components/Toast'
import { formatDateTime, formatMoney } from '../lib/format'
import { useAsync } from '../lib/useAsync'

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'seats' | 'delete'; event: EventItem }
  | null

export function Admin() {
  const { data: events, error, loading, reload } = useAsync(eventsApi.list)
  const [dialog, setDialog] = useState<Dialog>(null)
  const notify = useToast()
  const close = useCallback(() => setDialog(null), [])

  function saved(message: string) {
    notify(message)
    close()
    reload()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Manage events</h1>
          <p className="mt-1 text-sm text-slate-500">Upcoming events only.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'create' })}>
          <Icon name="plus" />
          Add event
        </button>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading && !events && <Spinner label="Loading events" />}
      {events?.length === 0 && <EmptyState title="No events yet" hint="Add your first event." />}

      {events && events.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                {['Code', 'Event', 'When', 'Price', 'Seats', 'Actions'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{event.code}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{event.name}</p>
                    <p className="text-slate-500">{event.venue}</p>
                  </td>
                  <td className="px-4 py-3">{formatDateTime(event.starts_at)}</td>
                  <td className="px-4 py-3">{formatMoney(event.price)}</td>
                  <td className="px-4 py-3">{event.seats_available}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" className="btn-secondary h-8 px-3"
                        onClick={() => setDialog({ kind: 'edit', event })}>
                        Edit
                      </button>
                      <button type="button" className="btn-secondary h-8 px-3"
                        onClick={() => setDialog({ kind: 'seats', event })}>
                        Add seats
                      </button>
                      <button type="button" className="btn-danger h-8 px-3"
                        onClick={() => setDialog({ kind: 'delete', event })}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === 'create' && <EventFormModal onClose={close} onSaved={saved} />}
      {dialog?.kind === 'edit' && (
        <EventFormModal event={dialog.event} onClose={close} onSaved={saved} />
      )}
      {dialog?.kind === 'seats' && (
        <AddSeatsModal event={dialog.event} onClose={close} onSaved={saved} />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete event?"
          message={`${dialog.event.name} will be permanently removed.`}
          confirmLabel="Yes, delete"
          dismissLabel="Keep event"
          onClose={close}
          onConfirm={async () => {
            await eventsApi.remove(dialog.event.id)
            saved('Event deleted')
          }}
        />
      )}
    </div>
  )
}
