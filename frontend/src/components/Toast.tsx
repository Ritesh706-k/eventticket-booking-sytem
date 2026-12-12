import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Notify = (message: string, kind?: 'success' | 'error') => void
interface Toast {
  id: number
  message: string
  kind: 'success' | 'error'
}

const ToastContext = createContext<Notify>(() => {})
export const useToast = () => useContext(ToastContext)

let nextId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify = useCallback<Notify>((message, kind = 'success') => {
    const id = ++nextId
    setToasts((all) => [...all, { id, message, kind }])
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <p
            key={t.id}
            className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              t.kind === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
          >
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
