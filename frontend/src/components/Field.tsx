import type { InputHTMLAttributes } from 'react'

/** A labelled input. The wrapping <label> ties the text to the control for screen readers. */
export function Field({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="label">
      {label}
      <input className="input" {...input} />
    </label>
  )
}
