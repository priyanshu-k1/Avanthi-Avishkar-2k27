import { API_URL } from './constants'
import { supabase } from './supabase'

const signOut = () => supabase.auth.signOut({ scope: 'local' })

const adminFetch = async (path, { method = 'GET', body, signal } = {}) => {
  const { data } = await supabase.auth.getSession()
  if (!data.session) {
    await signOut()
    throw new Error('Sign in required')
  }

  const headers = { Authorization: `Bearer ${data.session.access_token}` }
  const file = body instanceof Blob
  if (body) headers['Content-Type'] = file ? 'application/octet-stream' : 'application/json'

  try {
    return await fetch(`${API_URL}/api/admin${path}`, {
      method,
      signal,
      headers,
      body: file ? body : body && JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('The server could not be reached. Check the connection and try again.', {
      cause: error,
    })
  }
}

const fail = async (response, payload) => {
  if (response.status === 401 || response.status === 403) await signOut()
  throw new Error(payload?.error || 'The request failed. Try again.')
}

export const apiRequest = async (path, options) => {
  const response = await adminFetch(path, options)
  if (response.status === 204) return null
  const payload = await response.json().catch(() => null)
  if (response.ok && payload) return payload
  return fail(response, payload)
}

export const apiDownload = async (path, filename) => {
  const response = await adminFetch(path)
  if (!response.ok) return fail(response, await response.json().catch(() => null))

  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}