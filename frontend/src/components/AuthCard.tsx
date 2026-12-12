import type { FormEvent, ReactNode } from 'react'
import { Logo } from './Logo'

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
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <aside className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <Logo inverted />
        <div className="max-w-md">
          <p className="text-4xl leading-tight font-semibold tracking-tight">
            Your seat for the next great night out.
          </p>
          <p className="mt-4 text-base text-slate-300">
            Concerts, conferences, sport and theatre in one place. Book in seconds and manage
            every ticket from your account.
          </p>
        </div>
        <p className="text-sm text-slate-400">Live availability · Instant confirmation</p>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="page-title">{props.title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{props.subtitle}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {props.children}
            {props.error && (
              <p role="alert" className="alert">
                {props.error}
              </p>
            )}
            <button type="submit" disabled={props.busy} className="btn-primary w-full">
              {props.busy ? 'Please wait…' : props.submitLabel}
            </button>
          </form>
          <p className="mt-8 text-sm text-slate-500">{props.footer}</p>
        </div>
      </main>
    </div>
  )
}
