import { API_URL } from './constants'

const publicRequest = async (path, { body, ...options } = {}) => {
  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...options,
      ...(body && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('The server could not be reached. Check the connection and try again.', {
      cause: error,
    })
  }

  const payload = await response.json().catch(() => null)
  if (response.ok && payload) return payload

  const failure = new Error(payload?.error || 'The request failed. Try again.')
  failure.status = response.status
  throw failure
}

export const getOpenEvents = (signal) => publicRequest('/events', { signal })

export const createRegistration = (body) => publicRequest('/registrations', { body })

export const getResultsStatus = (signal) => publicRequest('/results', { signal })

export const getResults = (rollNumber) =>
  publicRequest(`/students/${encodeURIComponent(rollNumber)}/allocations`)

export const getEventTeams = (eventId, signal) =>
  publicRequest(`/events/${encodeURIComponent(eventId)}/teams`, { signal })

export const getQuizStudent = (rollNumber) =>
  publicRequest(`/quiz/students/${encodeURIComponent(rollNumber)}`)

export const startQuiz = (body) => publicRequest('/quiz/start', { body })

export const sendQuizAnswer = (body) => publicRequest('/quiz/answer', { body })

export const sendTabSwitch = async (token) => {
  await fetch(`${API_URL}/api/quiz/tab-switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
    keepalive: true,
  })
}
