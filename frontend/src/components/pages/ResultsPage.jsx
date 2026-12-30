import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getResults } from '../../utils/publicApi'
import EventTeams from '../teams/EventTeams'
import TeamCard from '../teams/TeamCard'

const ROLL_LENGTH = 12

const ResultsPage = () => {
  const [roll, setRoll] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [state, setState] = useState({ status: 'idle' })

  const search = async (event) => {
    event.preventDefault()
    if (state.status === 'loading') return
    if (roll.length !== ROLL_LENGTH) return setInvalid(true)

    setState({ status: 'loading' })
    try {
      setState({ status: 'ready', data: await getResults(roll) })
    } catch (error) {
      if (error.status === 404) return setState({ status: 'unknown' })
      setState({ status: 'failed', message: error.message })
    }
  }

  const change = ({ target }) => {
    setRoll(target.value.replace(/\D/g, '').slice(0, ROLL_LENGTH))
    setInvalid(false)
  }

  const renderResult = () => {
    if (state.status === 'loading') {
      return (
        <div role="status">
          <p className="loading">Loading teams</p>
          <div className="placeholder-row" />
          <div className="placeholder-row" />
        </div>
      )
    }
    if (state.status === 'failed') {
      return (
        <div role="alert" className="banner banner-error">
          <p>{state.message}</p>
          <button type="submit" form="roll-search" className="btn btn-secondary">
            Try again
          </button>
        </div>
      )
    }
    if (state.status === 'unknown') {
      return (
        <div role="status" className="empty-state">
          <h2 className="text-h3">No registration found</h2>
          <p>Check the roll number and search again.</p>
        </div>
      )
    }
    if (state.status !== 'ready') return null

    const { student, results } = state.data
    return (
      <div className="flex flex-col gap-6" aria-live="polite">
        <div>
          <h2 className="text-h2 wrap-anywhere">{student.name}</h2>
          <p className="data">
            {student.roll_number}, {student.batch}
          </p>
        </div>
        {results.length === 0 && (
          <div className="empty-state">
            <h3 className="text-h3">Results not published yet</h3>
            <p>Teams appear here after organisers publish them.</p>
          </div>
        )}
        {results.map((result) => (
          <section key={result.event_id} className="flex flex-col gap-2">
            <h3 className="text-h3 wrap-anywhere">{result.event_name}</h3>
            <TeamCard team={result} youRoll={student.roll_number} />
          </section>
        ))}
      </div>
    )
  }

  return (
    <main className="page page-public flex flex-col gap-8">
      <div className="mx-auto flex w-full max-w-form flex-col gap-8">
        <Link to="/" className="nav-link self-start">
          Back to registration
        </Link>
        <h1 className="text-h1">Find my team</h1>
        <form id="roll-search" className="field" noValidate onSubmit={search}>
          <label htmlFor="lookup-roll" className="field-label">
            Roll number
          </label>
          <div className="search">
            <input
              id="lookup-roll"
              className="input search-input"
              inputMode="numeric"
              autoComplete="off"
              value={roll}
              onChange={change}
              aria-invalid={invalid ? true : undefined}
              aria-describedby={invalid ? 'lookup-roll-error' : undefined}
            />
            <button
              type="submit"
              className="btn btn-primary search-button"
              aria-busy={state.status === 'loading'}
            >
              {state.status === 'loading' ? 'Searching…' : 'Find teams'}
            </button>
          </div>
          {invalid && (
            <span id="lookup-roll-error" className="field-error">
              <span className="field-error-prefix">Error:</span> Enter your 12-digit roll number.
            </span>
          )}
        </form>
        {renderResult()}
      </div>
      <EventTeams youRoll={state.data?.student.roll_number} />
    </main>
  )
}

export default ResultsPage
