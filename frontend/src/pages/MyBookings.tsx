import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingsApi } from '../api'
import type { Booking } from '../api/types'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Spinner } from '../components/Spinner'
import { EmptyState, ErrorBanner } from '../components/States'
import { useToast } from '../components/Toast'
import { formatDateTime, formatMoney } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export function MyBookings() {
  const { data: bookings, error, loading, reload } = useAsync(bookingsApi.mine)
  const [cancelling, setCancelling] = useState<Booking | null>(null)
  const notify = useToast()
  const close = useCallback(() => setCancelling(null), [])

  async function confirmCancel() {
    await bookingsApi.cancel(cancelling!.id)
    notify('Booking cancelled. Your seats have been released.')
    close()
    reload()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">My bookings</h1>
      {error && <ErrorBanner message={error} />}
      {loading && !bookings && <Spinner label="Loading bookings" />}
      {bookings?.length === 0 && (
        <>
          <EmptyState title="No bookings yet" hint="Your tickets will show up here." />
          <p className="text-center">
            <Link to="/" className="btn-primary">
              Browse events
            </Link>
          </p>
        </>
      )}
      <ul className="space-y-3">
        {bookings?.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-lg font-bold">{b.event.name}</h2>
              <p className="text-sm text-slate-600">
                {b.event.venue} · {formatDateTime(b.event.starts_at)}
              </p>
              <p className="text-sm text-slate-500">
                {b.tickets} ticket{b.tickets === 1 ? '' : 's'} · booked {formatDateTime(b.booked_at)}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xl font-extrabold">{formatMoney(b.total_price)}</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  b.status === 'confirmed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {b.status}
              </span>
              {b.can_cancel && (
                <button type="button" className="btn-danger" onClick={() => setCancelling(b)}>
                  Cancel
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${cancelling.tickets} ticket(s) for ${cancelling.event.name} will be released.`}
          confirmLabel="Yes, cancel"
          dismissLabel="Keep booking"
          onConfirm={confirmCancel}
          onClose={close}
        />
      )}
    </div>
  )
}
