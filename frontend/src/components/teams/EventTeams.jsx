import { useEffect, useState } from 'react'
import { getEventTeams, getResultsStatus } from '../../utils/publicApi'
import TeamCard from './TeamCard'

const EventTeams = ({ youRoll }) => {
  const [list, setList] = useState({ status: 'loading', events: [] })
  const [picked, setPicked] = useState('')
  const [result, setResult] = useState(null)
  const [listRun, setListRun] = useState(0)
  const [teamRun, setTeamRun] = useState(0)

  const selected = picked || list.events[0]?.event_id
  const current = result?.id === selected ? result : null

  useEffect(() => {
    const controller = new AbortController()

    getResultsStatus(controller.signal)
      .then(({ events = [] }) => setList({ status: 'ready', events }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setList({ status: 'failed', events: [], message: error.message })
        }
      })

    return () => controller.abort()
  }, [listRun])

  useEffect(() => {
    if (!selected) return undefined
    const controller = new AbortController()

    getEventTeams(selected, controller.signal)
      .then(({ teams }) => setResult({ id: selected, teams }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ id: selected, message: error.message })
      })

    return () => controller.abort()
  }, [selected, teamRun])

  const retryList = () => {
    setList({ status: 'loading', events: [] })
    setListRun((value) => value + 1)
  }

  const retryTeams = () => {
    setResult(null)
    setTeamRun((value) => value + 1)
  }

  const loading = (
    <div role="status">
      <p className="loading">Loading teams</p>
      <div className="placeholder-row" />
      <div className="placeholder-row" />
    </div>
  )

  const failure = (message, retry) => (
    <div role="alert" className="banner banner-error">
      <p>{message}</p>
      <button type="button" className="btn btn-secondary" onClick={retry}>
        Try again
      </button>
    </div>
  )

  const renderTeams = () => {
    if (!current) return loading
    if (current.message) return failure(current.message, retryTeams)
    return (
      <div className="allocation-published">
        <div className="team-grid">
          {current.teams.map((team) => (
            <TeamCard key={team.team_number} team={team} youRoll={youRoll} />
          ))}
        </div>
      </div>
    )
  }

  const renderContent = () => {
    if (list.status === 'loading') return loading
    if (list.status === 'failed') return failure(list.message, retryList)
    if (list.events.length === 0) {
      return (
        <div className="empty-state">
          <h3 className="text-h3">Results not published yet</h3>
          <p>Teams appear here after organisers publish them.</p>
        </div>
      )
    }
    return (
      <>
        <div role="group" aria-label="Choose an event" className="flex flex-wrap gap-2">
          {list.events.map((event) => (
            <button
              key={event.event_id}
              type="button"
              className="btn btn-secondary h-auto min-h-12 py-2 wrap-anywhere aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-canvas"
              aria-pressed={event.event_id === selected}
              onClick={() => setPicked(event.event_id)}
            >
              {event.event_name}
            </button>
          ))}
        </div>
        {renderTeams()}
      </>
    )
  }

  return (
    <section className="flex flex-col gap-4 border-t border-line-strong pt-8">
      <h2 className="text-h2">Teams by event</h2>
      {renderContent()}
    </section>
  )
}

export default EventTeams
