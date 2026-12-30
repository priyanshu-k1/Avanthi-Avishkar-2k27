import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { API_URL } from '../../utils/constants'
import { supabase } from '../../utils/supabase'

const ProtectedRoute = ({ children }) => {
  const [status, setStatus] = useState('checking')
  const [run, setRun] = useState(0)

  useEffect(() => {
    let cancelled = false
    const update = (next) => {
      if (!cancelled) setStatus(next)
    }

    const check = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!data.session) return update('signedOut')

        const response = await fetch(`${API_URL}/api/admin/me`, {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
        })
        if (response.ok) return update('allowed')
        if (response.status !== 401 && response.status !== 403) return update('failed')

        update(response.status === 403 ? 'forbidden' : 'signedOut')
        await supabase.auth.signOut({ scope: 'local' })
      } catch (error) {
        console.warn(error.message)
        update('failed')
      }
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setStatus((current) => (current === 'forbidden' ? current : 'signedOut'))
      }
    })

    check()

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [run])

  if (status === 'allowed') return children

  if (status === 'signedOut' || status === 'forbidden') {
    return <Navigate to="/admin/login" replace state={{ forbidden: status === 'forbidden' }} />
  }

  const retry = () => {
    setStatus('checking')
    setRun((value) => value + 1)
  }

  return (
    <main className="page page-form">
      {status === 'failed' ? (
        <div role="alert" className="banner banner-error">
          <p>Your access could not be checked.</p>
          <button type="button" className="btn btn-primary" onClick={retry}>
            Try again
          </button>
        </div>
      ) : (
        <p role="status" className="loading">
          Checking access…
        </p>
      )}
    </main>
  )
}

export default ProtectedRoute
