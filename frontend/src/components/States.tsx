import { Icon } from './Icon'

export function ErrorBanner({ message }: { message: string }) {
  return (
    <p role="alert" className="alert">
      {message}
    </p>
  )
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="card border-dashed p-12 text-center">
      <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon name="search" className="size-5" />
      </span>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      <p className="text-sm text-slate-500">{hint}</p>
    </div>
  )
}
