import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../utils/supabase'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(
    location.state?.forbidden ? 'This account does not have admin access.' : '',
  )

  const signIn = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: form.get('email'),
      password: form.get('password'),
    })
    if (signInError) {
      setError(signInError.message)
      setBusy(false)
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <main className="page page-form flex flex-col gap-6">
      <h1 className="text-h1">Admin sign in</h1>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>
            <span className="font-semibold">Error:</span> {error}
          </p>
        </div>
      )}
      <form className="flex flex-col gap-4" onSubmit={signIn}>
        <label className="field">
          <span className="field-label">Email</span>
          <input className="input" type="email" name="email" autoComplete="username" required />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="input"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" className="btn btn-primary" aria-busy={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}

export default AdminLoginPage
