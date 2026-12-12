import { useCallback, useState } from 'react'
import { eventsApi } from '../api'
import type { EventItem } from '../api/types'
import { BookingModal } from '../components/BookingModal'
import { EventCard } from '../components/EventCard'
import { SearchFilters } from '../components/SearchFilters'
import { Spinner } from '../components/Spinner'
import { EmptyState, ErrorBanner } from '../components/States'
import { useToast } from '../components/Toast'
import { buildSearchParams, emptyFilters, type Filters } from '../lib/search'
import { useAsync } from '../lib/useAsync'

export function Dashboard() {
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [booking, setBooking] = useState<EventItem | null>(null)
  const notify = useToast()

  const load = useCallback(() => {
    const params = buildSearchParams(filters)
    return params.toString() ? eventsApi.search(params) : eventsApi.list()
  }, [filters])
  const { data: events, error, loading, reload } = useAsync(load)
  const closeModal = useCallback(() => setBooking(null), [])

  function onBooked(tickets: number) {
    notify(`Booked ${tickets} ticket${tickets === 1 ? '' : 's'} for ${booking!.name}`)
    closeModal()
    reload()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Upcoming events</h1>
        <p className="text-slate-500">Find something great and grab your seats.</p>
      </div>
      <SearchFilters onSearch={setFilters} />
      {error && <ErrorBanner message={error} />}
      {loading && !events && <Spinner label="Loading events" />}
      {!error && events?.length === 0 && (
        <EmptyState title="No events found" hint="Try changing or clearing your filters." />
      )}
      {!error && events && events.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={() => setBooking(event)} />
          ))}
        </div>
      )}
      {booking && (
        <BookingModal event={booking} onClose={closeModal} onBooked={onBooked} onRejected={reload} />
      )}
    </div>
  )
}
