import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ADMIN, fakeApi, makeEvent, type Handler } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

function setup(extra: Record<string, Handler> = {}) {
  const calls = fakeApi({
    'GET /api/auth/me': () => [200, ADMIN],
    'GET /api/events': () => [200, [makeEvent()]],
    ...extra,
  })
  return { calls, user: renderApp('/admin', { loggedIn: true }) }
}

const dialog = () => within(screen.getByRole('dialog'))
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
const row = async (name: string) => within((await screen.findByText(name)).closest('tr')!)

describe('admin', () => {
  it('adds an event', async () => {
    const { user, calls } = setup({ 'POST /api/events': () => [201, makeEvent({ id: 2 })] })
    await user.click(await screen.findByRole('button', { name: /add event/i }))
    await user.type(dialog().getByLabelText(/event code/i), 'NEW-1')
    await user.type(dialog().getByLabelText(/name/i), 'New Show')
    await user.type(dialog().getByLabelText(/venue/i), 'Hall A')
    await user.selectOptions(dialog().getByLabelText(/category/i), 'theatre')
    fireEvent.change(dialog().getByLabelText(/date and time/i), {
      target: { value: '2030-05-01T19:30' },
    })
    await user.type(dialog().getByLabelText(/ticket price/i), '750')
    await user.type(dialog().getByLabelText(/seats/i), '120')
    await user.click(dialog().getByRole('button', { name: /save/i }))
    await closed()
    expect(calls.find((c) => c.key === 'POST /api/events')!.body).toEqual({
      code: 'NEW-1',
      name: 'New Show',
      venue: 'Hall A',
      category: 'theatre',
      starts_at: new Date('2030-05-01T19:30').toISOString(),
      price: 750,
      seats_available: 120,
    })
  })

  it('shows a duplicate-code error inside the form', async () => {
    const { user } = setup({
      'PUT /api/events/1': () => [409, { detail: 'An event with this code already exists' }],
    })
    await user.click((await row('Rock Night')).getByRole('button', { name: /edit/i }))
    await user.clear(dialog().getByLabelText(/event code/i))
    await user.type(dialog().getByLabelText(/event code/i), 'TAKEN')
    await user.click(dialog().getByRole('button', { name: /save/i }))
    expect(await dialog().findByRole('alert')).toHaveTextContent('already exists')
  })

  it('sends only the changed fields when editing', async () => {
    const { user, calls } = setup({ 'PUT /api/events/1': () => [200, makeEvent()] })
    await user.click((await row('Rock Night')).getByRole('button', { name: /edit/i }))
    expect(dialog().queryByLabelText(/seats/i)).not.toBeInTheDocument()
    await user.clear(dialog().getByLabelText(/^name/i))
    await user.type(dialog().getByLabelText(/^name/i), 'Renamed')
    await user.click(dialog().getByRole('button', { name: /save/i }))
    await closed()
    expect(calls.find((c) => c.key === 'PUT /api/events/1')!.body).toEqual({ name: 'Renamed' })
  })

  it('deletes only after confirmation', async () => {
    const { user, calls } = setup({ 'DELETE /api/events/1': () => [204] })
    await user.click((await row('Rock Night')).getByRole('button', { name: /delete/i }))
    expect(calls.some((c) => c.key.startsWith('DELETE'))).toBe(false)
    await user.click(dialog().getByRole('button', { name: /yes, delete/i }))
    await closed()
    expect(calls.some((c) => c.key === 'DELETE /api/events/1')).toBe(true)
  })

  it('adds seats', async () => {
    const { user, calls } = setup({ 'POST /api/events/1/add-seats': () => [200, makeEvent()] })
    await user.click((await row('Rock Night')).getByRole('button', { name: /add seats/i }))
    await user.type(dialog().getByLabelText(/seats to add/i), '50')
    await user.click(dialog().getByRole('button', { name: /^add$/i }))
    await closed()
    expect(calls.find((c) => c.key === 'POST /api/events/1/add-seats')!.body).toEqual({ seats: 50 })
  })
})
