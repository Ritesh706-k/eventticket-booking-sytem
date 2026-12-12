export function ErrorBanner({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {message}
    </p>
  )
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="card border-dashed p-12 text-center">
      <p className="text-4xl" aria-hidden="true">🔎</p>
      <p className="mt-2 font-semibold">{title}</p>
      <p className="text-sm text-slate-500">{hint}</p>
    </div>
  )
}
