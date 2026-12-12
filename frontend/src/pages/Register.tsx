import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AuthCard } from '../components/AuthCard'
import { Field } from '../components/Field'
import { useSubmit } from '../lib/useSubmit'

export function Register() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { busy, error, run } = useSubmit()

  return (
    <AuthCard
      title="Create your account"
      subtitle="Book concerts, talks, matches and plays"
      error={error}
      busy={busy}
      submitLabel="Create account"
      onSubmit={() => run(() => register(name, email, password))}
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Field label="Name" autoComplete="name" required maxLength={100} value={name}
        onChange={(e) => setName(e.target.value)} />
      <Field label="Email" type="email" autoComplete="email" required value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password (8+ characters)" type="password" autoComplete="new-password" required
        minLength={8} maxLength={64} value={password}
        onChange={(e) => setPassword(e.target.value)} />
    </AuthCard>
  )
}
