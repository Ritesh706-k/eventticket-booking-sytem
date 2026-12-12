import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { USER, fakeApi, makeEvent, type Handler } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

const past = new Date(Date.now() - 3600_000).toISOString()

function setup(events = [makeEvent()], extra: Record<string, Handler> = {}) {
  const calls = fakeApi({
    'GET /api/auth/me': () => [200, USER],
    'GET /api/events': () => [200, events],
    ...extra,
  })
  const user = renderApp('/', { loggedIn: true })
  return { calls, user }
}

const card = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('article')!)

describe('event list', () => {
  it('shows each event with venue, price and seats', async () => {
    setup([makeEvent({ price: 1500, seats_available: 7 })])
    const c = await card('Rock Night')
    expect(c.getByText(/city arena/i)).toBeInTheDocument()
    expect(c.getByText('₹1,500')).toBeInTheDocument()
    expect(c.getByText(/7 seats left/i)).toBeInTheDocument()
  })

  it('disables booking for sold-out and already-started events', async () => {
    setup([
      makeEvent({ id: 1, name: 'Full House', seats_available: 0 }),
      makeEvent({ id: 2, name: 'Old Show', starts_at: past }),
      makeEvent({ id: 3, name: 'Open Gig' }),
    ])
    expect((await card('Full House')).getByRole('button', { name: /sold out/i })).toBeDisabled()
    expect((await card('Old Show')).getByRole('button', { name: /started/i })).toBeDisabled()
    expect((await card('Open Gig')).getByRole('button', { name: /book/i })).toBeEnabled()
  })

  it('has a friendly empty state', async () => {
    setup([])
    expect(await screen.findByText(/no events found/i)).toBeInTheDocument()
  })

  it('shows an error when events cannot be loaded', async () => {
    setup([], { 'GET /api/events': () => [500, { detail: 'Database is down' }] })
    expect(await screen.findByRole('alert')).toHaveTextContent('Database is down')
  })
})

describe('search and filter', () => {
  it('queries the search endpoint with the chosen filters', async () => {
    const { calls, user } = setup([makeEvent()], {
      'GET /api/events/search': () => [200, [makeEvent({ name: 'Derby Final' })]],
    })
    await card('Rock Night')
    await user.type(screen.getByLabelText(/event name/i), 'derby')
    await user.selectOptions(screen.getByLabelText(/category/i), 'sports')
    await user.click(screen.getByRole('button', { name: /search/i }))
    expect(await screen.findByRole('heading', { name: 'Derby Final' })).toBeInTheDocument()
    const search = calls.find((c) => c.key === 'GET /api/events/search')!
    expect(search.url.searchParams.get('name')).toBe('derby')
    expect(search.url.searchParams.get('category')).toBe('sports')
  })

  it('returns to the full list when filters are cleared', async () => {
    const { user } = setup([makeEvent()], { 'GET /api/events/search': () => [200, []] })
    await card('Rock Night')
    await user.type(screen.getByLabelText(/venue/i), 'nowhere')
    await user.click(screen.getByRole('button', { name: /search/i }))
    expect(await screen.findByText(/no events found/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /clear/i }))
    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
  })
})

describe('booking', () => {
  async function openModal(event = makeEvent({ price: 500, seats_available: 3 }), extra = {}) {
    const ctx = setup([event], extra)
    await ctx.user.click((await card(event.name)).getByRole('button', { name: /book/i }))
    const dialog = within(screen.getByRole('dialog'))
    return { ...ctx, dialog }
  }

  it('shows a live total as the quantity changes', async () => {
    const { user, dialog } = await openModal()
    expect(dialog.getByText('₹500')).toBeInTheDocument()
    await user.click(dialog.getByRole('button', { name: /more tickets/i }))
    expect(dialog.getByText('₹1,000')).toBeInTheDocument()
  })

  it('will not go below 1 or above the seats left', async () => {
    const { user, dialog } = await openModal()
    expect(dialog.getByRole('button', { name: /fewer tickets/i })).toBeDisabled()
    await user.click(dialog.getByRole('button', { name: /more tickets/i }))
    await user.click(dialog.getByRole('button', { name: /more tickets/i }))
    expect(dialog.getByRole('button', { name: /more tickets/i })).toBeDisabled()
    await user.clear(dialog.getByLabelText(/number of tickets/i))
    await user.type(dialog.getByLabelText(/number of tickets/i), '9')
    expect(dialog.getByText(/only 3 seat/i)).toBeInTheDocument()
    expect(dialog.getByRole('button', { name: /confirm booking/i })).toBeDisabled()
  })

  it('books the tickets, closes the dialog and refreshes the list', async () => {
    let seats = 3
    const { user, dialog, calls } = await openModal(makeEvent({ seats_available: 3 }), {
      'GET /api/events': () => [200, [makeEvent({ seats_available: seats })]],
      'POST /api/events/1/book': () => {
        seats = 1
        return [201, { id: 9, tickets: 2 }]
      },
    })
    await user.click(dialog.getByRole('button', { name: /more tickets/i }))
    await user.click(dialog.getByRole('button', { name: /confirm booking/i }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(calls.find((c) => c.key === 'POST /api/events/1/book')!.body).toEqual({ tickets: 2 })
    expect(await screen.findByText(/1 seats? left/i)).toBeInTheDocument()
    expect(screen.getByText(/booked 2 tickets/i)).toBeInTheDocument()
  })

  it('keeps the dialog open and explains a server rejection', async () => {
    const { user, dialog } = await openModal(makeEvent(), {
      'POST /api/events/1/book': () => [422, { detail: 'This event is sold out' }],
    })
    await user.click(dialog.getByRole('button', { name: /confirm booking/i }))
    expect(await dialog.findByRole('alert')).toHaveTextContent('This event is sold out')
  })
})
