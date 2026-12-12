import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { tokenStore } from '../api/client'

export function renderApp(path = '/', { loggedIn = false } = {}) {
  if (loggedIn) tokenStore.set('test-token')
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return user
}
