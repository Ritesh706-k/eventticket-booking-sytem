import type { FormEvent, ReactNode } from 'react'

interface Props {
  title: string
  subtitle: string
  error: string
  busy: boolean
  submitLabel: string
  onSubmit: () => void
  footer: ReactNode
  children: ReactNode
}

/** Shared frame for the login and register forms. */
export function AuthCard(props: Props) {
  function submit(event: FormEvent) {
    event.preventDefault()
    props.onSubmit()
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-600 p-4">
      <div className="card w-full max-w-sm p-8 shadow-2xl">
        <p className="text-center text-3xl">🎟️</p>
        <h1 className="mt-2 text-center text-2xl font-bold">{props.title}</h1>
        <p className="mt-1 text-center text-sm text-slate-500">{props.subtitle}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {props.children}
          {props.error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {props.error}
            </p>
          )}
          <button type="submit" disabled={props.busy} className="btn-primary w-full">
            {props.busy ? 'Please wait…' : props.submitLabel}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">{props.footer}</p>
      </div>
    </div>
  )
}
