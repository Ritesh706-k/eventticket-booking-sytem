import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { USER, fakeApi, makeEvent, type Handler } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

const booking = (over: Record<string, unknown> = {}) => ({
  id: 5,
  user_id: 2,
  event_id: 1,
  tickets: 3,
  total_price: 1500,
  booked_at: new Date().toISOString(),
  status: 'confirmed',
  event: makeEvent(),
  can_cancel: true,
  ...over,
})

function setup(rows: unknown[], extra: Record<string, Handler> = {}) {
  const calls = fakeApi({
    'GET /api/auth/me': () => [200, USER],
    'GET /api/bookings/me': () => [200, rows],
    ...extra,
  })
  return { calls, user: renderApp('/bookings', { loggedIn: true }) }
}

const item = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('li')!)

describe('my bookings', () => {
  it('lists tickets, total and status', async () => {
    setup([booking()])
    const row = await item('Rock Night')
    expect(row.getByText(/3 tickets/i)).toBeInTheDocument()
    expect(row.getByText('₹1,500')).toBeInTheDocument()
    expect(row.getByText('confirmed')).toBeInTheDocument()
  })

  it('offers Cancel only on bookings that can still be cancelled', async () => {
    setup([
      booking({ id: 1, event: makeEvent({ name: 'Open' }) }),
      booking({ id: 2, status: 'cancelled', can_cancel: false, event: makeEvent({ name: 'Gone' }) }),
      booking({ id: 3, can_cancel: false, event: makeEvent({ name: 'Past' }) }),
    ])
    expect((await item('Open')).getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    expect((await item('Gone')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    expect((await item('Past')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })

  it('cancels after confirmation and refreshes', async () => {
    let cancelled = false
    const { user, calls } = setup([], {
      'GET /api/bookings/me': () => [
        200,
        [booking(cancelled ? { status: 'cancelled', can_cancel: false } : {})],
      ],
      'POST /api/bookings/5/cancel': () => {
        cancelled = true
        return [200, booking({ status: 'cancelled', can_cancel: false })]
      },
    })
    await user.click((await item('Rock Night')).getByRole('button', { name: /cancel/i }))
    expect(calls.some((c) => c.key.startsWith('POST'))).toBe(false)
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /yes, cancel/i }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('cancelled')).toBeInTheDocument()
    expect(screen.getByText(/booking cancelled/i)).toBeInTheDocument()
  })

  it('shows the server reason when cancelling fails', async () => {
    const { user } = setup([booking()], {
      'POST /api/bookings/5/cancel': () => [409, { detail: 'The event has already started' }],
    })
    await user.click((await item('Rock Night')).getByRole('button', { name: /cancel/i }))
    const dialog = within(screen.getByRole('dialog'))
    await user.click(dialog.getByRole('button', { name: /yes, cancel/i }))
    expect(await dialog.findByRole('alert')).toHaveTextContent('already started')
  })

  it('has a friendly empty state', async () => {
    setup([])
    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument()
  })
})
