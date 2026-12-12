import type { EventItem } from '../api/types'
import { categoryStyle } from '../lib/categories'
import { formatDateTime, formatMoney } from '../lib/format'
import { eventState } from '../lib/rules'

const LABELS = { bookable: 'Book', sold_out: 'Sold out', started: 'Started' }

export function EventCard({ event, onBook }: { event: EventItem; onBook: () => void }) {
  const state = eventState(event)
  const style = categoryStyle(event.category)
  const few = event.seats_available > 0 && event.seats_available <= 10

  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={`flex h-28 items-end justify-between bg-gradient-to-br p-4 ${style.gradient}`}>
        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 capitalize">
          {event.category}
        </span>
        <span className="text-4xl" aria-hidden="true">
          {style.icon}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="text-lg leading-snug font-bold">{event.name}</h2>
        <p className="text-sm text-slate-600">📍 {event.venue}</p>
        <p className="text-sm text-slate-600">🗓️ {formatDateTime(event.starts_at)}</p>
        <p className={`text-sm ${few ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
          {event.seats_available === 0 ? 'No seats left' : `${event.seats_available} seats left`}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-xl font-extrabold">{formatMoney(event.price)}</span>
          <button type="button" onClick={onBook} disabled={state !== 'bookable'} className="btn-primary">
            {LABELS[state]}
          </button>
        </div>
      </div>
    </article>
  )
}
