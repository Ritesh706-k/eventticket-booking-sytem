import { useSubmit } from '../lib/useSubmit'
import { Modal } from './Modal'

interface Props {
  title: string
  message: string
  confirmLabel: string
  dismissLabel: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

/** "Are you sure?" dialog for destructive actions; shows the server's reason on failure. */
export function ConfirmDialog(props: Props) {
  const { busy, error, run } = useSubmit()
  return (
    <Modal title={props.title} onClose={props.onClose}>
      <p className="text-sm text-slate-600">{props.message}</p>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={props.onClose}>
          {props.dismissLabel}
        </button>
        <button type="button" className="btn-danger" disabled={busy}
          onClick={() => run(props.onConfirm)}>
          {props.confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
