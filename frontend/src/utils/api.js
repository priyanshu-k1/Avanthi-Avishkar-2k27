import { API_URL } from './constants'
import { supabase } from './supabase'

const signOut = () => supabase.auth.signOut({ scope: 'local' })

export const apiRequest = async (path, { method = 'GET', body, signal } = {}) => {
  const { data } = await supabase.auth.getSession()
  if (!data.session) {
    await signOut()
    throw new Error('Sign in required')
  }

  const headers = { Authorization: `Bearer ${data.session.access_token}` }
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${API_URL}/api/admin${path}`, {
      method,
      signal,
      headers,
      body: body && JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('The server could not be reached. Check the connection and try again.', {
      cause: error,
    })
  }

  const payload = await response.json().catch(() => null)
  if (response.ok && payload) return payload
  if (response.status === 401 || response.status === 403) await signOut()
  throw new Error(payload?.error || 'The request failed. Try again.')
}