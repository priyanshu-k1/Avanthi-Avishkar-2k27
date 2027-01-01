import { useEffect, useState } from 'react'
import { apiDownload } from '../../utils/api'
import { getResultsStatus } from '../../utils/publicApi'

const LOADING = { status: 'loading', events: [], error: '' }

const toFileName = (name) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event'}-teams.xlsx`

const ExportButtons = () => {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [list, setList] = useState(LOADING)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!open) return undefined
    const controller = new AbortController()

    getResultsStatus(controller.signal)
      .then(({ events }) => setList({ status: 'ready', events, error: '' }))
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setList({ status: 'failed', events: [], error: failure.message })
        }
      })

    return () => controller.abort()
  }, [open, run])

  const download = async (id, path, filename) => {
    if (busy) return
    setBusy(id)
    setError('')
    try {
      await apiDownload(path, filename)
    } catch (failure) {
      setError(failure.message)
    }
    setBusy('')
  }

  const toggle = () => {
    setList(LOADING)
    setError('')
    setOpen((value) => !value)
  }

  const retry = () => {
    setList(LOADING)
    setRun((value) => value + 1)
  }

  const renderEvents = () => {
    if (list.status === 'loading') {
      return (
        <p role="status" className="loading">
          Loading events
        </p>
      )
    }
    if (list.status === 'failed') {
      return (
        <div role="alert" className="banner banner-error">
          <p>{list.error}</p>
          <button type="button" className="btn btn-secondary btn-admin" onClick={retry}>
            Try again
          </button>
        </div>
      )
    }
    if (list.events.length === 0) return <p className="text-muted">No teams are published yet.</p>

    return (
      <>
        <p className="text-label">Choose an event to download its teams</p>
        <div className="flex flex-wrap gap-3">
          {list.events.map((event) => (
            <button
              key={event.event_id}
              type="button"
              className="btn btn-secondary btn-admin"
              aria-busy={busy === event.event_id}
              onClick={() =>
                download(
                  event.event_id,
                  `/exports/teams/${event.event_id}`,
                  toFileName(event.event_name),
                )
              }
            >
              {busy === event.event_id ? 'Exporting…' : event.event_name}
            </button>
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-secondary btn-admin"
          aria-busy={busy === 'registrations'}
          onClick={() => download('registrations', '/exports/registrations', 'registrations.xlsx')}
        >
          {busy === 'registrations' ? 'Exporting…' : 'Export registrations'}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-admin"
          aria-expanded={open}
          aria-controls="team-exports"
          onClick={toggle}
        >
          Export teams
        </button>
      </div>
      {open && (
        <div id="team-exports" className="card flex flex-col gap-3">
          {renderEvents()}
        </div>
      )}
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}

export default ExportButtons