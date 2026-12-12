import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tokenStore } from '../api/client'
import { ADMIN, USER, fakeApi } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

const events = { 'GET /api/events': () => [200, []] as [number, unknown] }

describe('route guards', () => {
  it('sends visitors who are not logged in to the login page', async () => {
    fakeApi({})
    renderApp('/')
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
  })

  it('keeps regular users out of the admin page', async () => {
    fakeApi({ ...events, 'GET /api/auth/me': () => [200, USER] })
    renderApp('/admin', { loggedIn: true })
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument()
  })

  it('lets admins open the admin page', async () => {
    fakeApi({ ...events, 'GET /api/auth/me': () => [200, ADMIN] })
    renderApp('/admin', { loggedIn: true })
    expect(await screen.findByRole('heading', { name: /manage events/i })).toBeInTheDocument()
  })

  it('returns to login when the session has expired', async () => {
    fakeApi({ 'GET /api/auth/me': () => [401, { detail: 'Invalid or expired token' }] })
    renderApp('/', { loggedIn: true })
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    expect(tokenStore.get()).toBeNull()
  })
})

describe('login', () => {
  it('logs in and shows the events', async () => {
    fakeApi({
      ...events,
      'POST /api/auth/login': () => [200, { access_token: 't', token_type: 'bearer' }],
      'GET /api/auth/me': () => [200, USER],
    })
    const user = renderApp('/login')
    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Secret123!')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(tokenStore.get()).toBe('t')
  })

  it('shows the server message when credentials are wrong', async () => {
    fakeApi({ 'POST /api/auth/login': () => [401, { detail: 'Invalid email or password' }] })
    const user = renderApp('/login')
    await user.type(screen.getByLabelText(/email/i), 'a@example.com')
    await user.type(screen.getByLabelText(/password/i), 'wrongpass')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })
})

describe('register', () => {
  it('creates the account and logs straight in', async () => {
    const calls = fakeApi({
      ...events,
      'POST /api/auth/register': () => [201, USER],
      'POST /api/auth/login': () => [200, { access_token: 't' }],
      'GET /api/auth/me': () => [200, USER],
    })
    const user = renderApp('/register')
    await user.type(screen.getByLabelText(/name/i), 'Asha')
    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Secret123!')
    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    expect(calls[0]).toMatchObject({ key: 'POST /api/auth/register', body: { name: 'Asha' } })
  })

  it('shows why registration failed', async () => {
    fakeApi({
      'POST /api/auth/register': () => [409, { detail: 'A user with this email already exists' }],
    })
    const user = renderApp('/register')
    await user.type(screen.getByLabelText(/name/i), 'Asha')
    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'Secret123!')
    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists')
  })
})
