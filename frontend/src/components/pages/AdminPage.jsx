import { useEffect, useState } from 'react'
import { Link, useMatch, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import { supabase } from '../../utils/supabase'
import EventDetail from '../admin/EventDetail'
import EventForm from '../admin/EventForm'
import EventList from '../admin/EventList'
import ExportButtons from '../admin/ExportButtons'

const byName = (first, second) => first.name.localeCompare(second.name)

const AdminPage = () => {
  const eventId = useMatch('/admin/events/:eventId')?.params.eventId
  const navigate = useNavigate()
  const [list, setList] = useState({ status: 'loading', events: [], error: '' })
  const [run, setRun] = useState(0)
  const [version, setVersion] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshError, setRefreshError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/events', { signal: controller.signal })
      .then(({ events }) => setList({ status: 'ready', events, error: '' }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setList({ status: 'failed', events: [], error: error.message })
        }
      })

    return () => controller.abort()
  }, [run])

  const retry = () => {
    setList({ status: 'loading', events: [], error: '' })
    setRun((value) => value + 1)
  }

  const refresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    setRefreshError('')

    try {
      const { events } = await apiRequest('/events')
      setList({ status: 'ready', events, error: '' })
      setVersion((value) => value + 1)
    } catch (error) {
      setRefreshError(error.message)
    } finally {
      setRefreshing(false)
    }
  }

  const saveEvent = (saved) =>
    setList((current) => ({
      ...current,
      events: [...current.events.filter((event) => event.id !== saved.id), saved].sort(byName),
    }))

  const createEvent = (saved) => {
    saveEvent(saved)
    navigate(`/admin/events/${saved.id}?tab=setup`, { state: { created: true } })
  }

  const signOut = () => supabase.auth.signOut({ scope: 'local' })

  const selected = list.events.find((event) => event.id === eventId)

  const showDetail = Boolean(eventId) && list.status === 'ready'

  const renderDetail = () => {
    if (list.status !== 'ready') return null
    if (eventId === 'new') {
      return (
        <div className="flex flex-col gap-6">
          <h2 className="text-h2">New event</h2>
          <EventForm onSaved={createEvent} />
        </div>
      )
    }
    if (selected) {
      return <EventDetail key={`${selected.id}-${version}`} event={selected} onSaved={saveEvent} />
    }

    return (
      <div className="empty-state">
        <h2 className="text-h3">{eventId ? 'Event not found' : 'No event selected'}</h2>
        <p>Choose an event from the list.</p>
      </div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-admin">
      <header className="site-header">
        <h1 className="text-h1">Admin</h1>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-secondary btn-admin min-w-36"
            disabled={list.status === 'loading'}
            aria-busy={refreshing}
            onClick={refresh}
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" className="btn btn-secondary btn-admin" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      {refreshError && (
        <div role="alert" className="banner banner-error">
          <p>{refreshError}</p>
          <button type="button" className="btn btn-secondary btn-admin" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      <ExportButtons />
     

      <div className="admin-layout">
        <aside className={showDetail ? 'admin-list hidden lg:block' : 'admin-list'}>
          <EventList
            status={list.status}
            events={list.events}
            error={list.error}
            selectedId={eventId}
            onRetry={retry}
          />
        </aside>
        <section className={showDetail ? 'admin-detail' : 'admin-detail hidden lg:block'}>
          {showDetail && (
            <Link to="/admin" className="nav-link mb-4 lg:hidden">
              All events
            </Link>
          )}
          {renderDetail()}
        </section>
      </div>
    </main>
  )
}

export default AdminPage