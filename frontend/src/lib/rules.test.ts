import { describe, expect, it } from 'vitest'
import { eventState, ticketError } from './rules'
import { buildSearchParams, emptyFilters } from './search'
import { formatMoney } from './format'

const now = new Date('2026-06-01T12:00:00Z')
const event = (over: object = {}) => ({ seats_available: 5, starts_at: '2026-06-10T12:00:00Z', ...over })

describe('eventState', () => {
  it('is bookable with seats and a future start', () => {
    expect(eventState(event(), now)).toBe('bookable')
  })
  it('is sold out with zero seats', () => {
    expect(eventState(event({ seats_available: 0 }), now)).toBe('sold_out')
  })
  it('is started at or after the start time, even if seats remain', () => {
    expect(eventState(event({ starts_at: now.toISOString() }), now)).toBe('started')
    expect(eventState(event({ starts_at: '2026-05-01T00:00:00Z' }), now)).toBe('started')
  })
})

describe('ticketError', () => {
  it.each([0, -1, 2.5, Number.NaN])('rejects %s', (n) => {
    expect(ticketError(n, 5)).toMatch(/whole number/i)
  })
  it('rejects more than available', () => {
    expect(ticketError(6, 5)).toMatch(/only 5/i)
  })
  it('accepts 1 up to available', () => {
    expect(ticketError(1, 5)).toBeNull()
    expect(ticketError(5, 5)).toBeNull()
  })
})

describe('buildSearchParams', () => {
  it('is empty when no filter is set', () => {
    expect(buildSearchParams(emptyFilters).toString()).toBe('')
  })
  it('includes trimmed text and price filters only when filled', () => {
    const p = buildSearchParams({ ...emptyFilters, name: ' rock ', minPrice: '100' })
    expect(p.get('name')).toBe('rock')
    expect(p.get('min_price')).toBe('100')
    expect(p.has('venue')).toBe(false)
  })
  it('turns dates into an inclusive, timezone-aware day range', () => {
    const p = buildSearchParams({ ...emptyFilters, dateFrom: '2026-07-01', dateTo: '2026-07-01' })
    const from = new Date(p.get('date_from')!)
    const to = new Date(p.get('date_to')!)
    expect(p.get('date_from')).toMatch(/Z$/)
    expect(to.getTime() - from.getTime()).toBe(24 * 3600 * 1000 - 1)
  })
})

describe('formatMoney', () => {
  it('formats rupees with grouping', () => {
    expect(formatMoney(1500)).toBe('₹1,500')
    expect(formatMoney(19.5)).toBe('₹19.50')
  })
})
