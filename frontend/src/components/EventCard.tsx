import type { EventItem } from '../api/types'
import { categoryDot } from '../lib/categories'
import { formatDateTime, formatMoney } from '../lib/format'
import { eventState } from '../lib/rules'
import { Icon } from './Icon'

const LABELS = { bookable: 'Book', sold_out: 'Sold out', started: 'Started' }

export function EventCard({ event, onBook }: { event: EventItem; onBook: () => void }) {
  const state = eventState(event)
  const few = event.seats_available > 0 && event.seats_available <= 10
  const date = new Date(event.starts_at)

  return (
    <article className="card flex flex-col transition-shadow hover:shadow-[0_8px_24px_-12px_rgb(17_22_49/0.25)]">
      <div className="flex gap-4 p-5">
        <div aria-hidden="true" className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-md border border-slate-200 bg-slate-50">
          <span className="text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
            {date.toLocaleString('en-IN', { month: 'short' })}
          </span>
          <span className="text-2xl leading-7 font-semibold text-ink">{date.getDate()}</span>
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 capitalize">
            <span className={`size-1.5 rounded-full ${categoryDot(event.category)}`} />
            {event.category}
          </p>
          <h2 className="mt-1 text-base leading-snug font-semibold text-ink">{event.name}</h2>
        </div>
      </div>

      <div className="space-y-2 px-5 pb-5 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <Icon name="pin" className="size-4 text-slate-400" />
          {event.venue}
        </p>
        <p className="flex items-center gap-2">
          <Icon name="clock" className="size-4 text-slate-400" />
          {formatDateTime(event.starts_at)}
        </p>
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 px-5 py-4">
        <div>
          <p className="text-lg font-semibold text-ink tabular-nums">{formatMoney(event.price)}</p>
          <p className={`text-xs ${few ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
            {event.seats_available === 0 ? 'No seats left' : `${event.seats_available} seats left`}
          </p>
        </div>
        <button type="button" onClick={onBook} disabled={state !== 'bookable'} className="btn-primary min-w-24">
          {LABELS[state]}
        </button>
      </div>
    </article>
  )
}
