import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOpenEvents, getResultsStatus } from '../../utils/publicApi'
import Backdrop from '../landing/Backdrop.jsx'
import Header from '../landing/Header.jsx'
import LandingHero from '../landing/LandingHero.jsx'
import RegistrationBanner from '../registration/RegistrationBanner.jsx'
import RegistrationForm from '../registration/RegistrationForm.jsx'
import RollSearch from '../teams/RollSearch.jsx'
import './landing.css'
import { ArrowUpRight } from 'lucide-react'

const PORTFOLIO_URL = 'https://priyanshu-portfolio-v2.vercel.app/'
const LOADING = { status: 'loading', events: [], error: '' }

const Loading = ({ label }) => (
  <div role="status">
    <p className="loading">{label}</p>
    <div className="placeholder-row" />
    <div className="placeholder-row" />
  </div>
)

const Failure = ({ message, onRetry }) => (
  <div role="alert" className="banner banner-error">
    <p>{message}</p>
    <button type="button" className="btn btn-secondary" onClick={onRetry}>
      Try again
    </button>
  </div>
)

const LandingPage = () => {
  const [paused, setPaused] = useState(false)
  const [list, setList] = useState(LOADING)
  const [results, setResults] = useState(LOADING)
  const [run, setRun] = useState(0)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const load = (request, save) =>
      request(controller.signal)
        .then(({ events }) => save({ status: 'ready', events, error: '' }))
        .catch((error) => {
          if (!controller.signal.aborted) {
            save({ status: 'failed', events: [], error: error.message })
          }
        })

    load(getOpenEvents, setList)
    load(getResultsStatus, setResults)

    return () => controller.abort()
  }, [run])

  const reload = () => setRun((value) => value + 1)

  const closed = list.status === 'ready' && list.events.every((event) => event.is_full)
  const hasResults = results.events.length > 0
  const eventNames = results.events.map((event) => event.event_name).join(', ')

  const getTagline = () => {
    if (!closed) return 'Pick your events. Teams are drawn at random for each one.'
    return hasResults ? 'Enter your roll number to find your team.' : ''
  }

  const renderClosed = () => {
    if (results.status === 'loading') return <Loading label="Loading results" />
    if (results.status === 'failed') return <Failure message={results.error} onRetry={reload} />
    if (!hasResults) {
      return (
        <div className="empty-state">
          <h2 className="text-h3">Registration is closed</h2>
          <p>Results not published yet.</p>
        </div>
      )
    }
    return (
      <section className="flex flex-col gap-6" aria-labelledby="results-title">
        <h2 id="results-title" className="text-h2 wrap-anywhere">
          Grouping results are out now for {eventNames}
        </h2>
        <RollSearch />
      </section>
    )
  }

  const renderContent = () => {
    if (list.status === 'loading') return <Loading label="Loading events" />
    if (list.status === 'failed') return <Failure message={list.error} onRetry={reload} />
    if (closed) return renderClosed()
    return <RegistrationForm events={list.events} onReload={reload} onNotice={setNotice} />
  }

  return (
    <div className={paused ? 'landing motion-paused flex flex-col' : 'landing flex flex-col'}>
      <Backdrop />
      <Header />
      <main className="page page-form flex flex-1 flex-col gap-8">
        <LandingHero
          paused={paused}
          onToggleMotion={() => setPaused((value) => !value)}
          tagline={getTagline()}
        />
        <RegistrationBanner notice={notice} onDismiss={() => setNotice(null)} />
        {renderContent()}
        {hasResults && (
          <Link to="/results" className="btn btn-secondary">
            Grouping results
          </Link>
        )}
      </main>
      <footer className="flex flex-col items-center gap-3 border-t border-line bg-canvas p-5 text-center text-small text-muted sm:flex-row sm:justify-between sm:text-left">
        <p>© {new Date().getFullYear()} Avanthi PG College Dilsukhnagar</p>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-ink transition-colors hover:border-primary hover:bg-primary hover:text-canvas">
          Developed by Priyanshu Kumar
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </footer>
    </div>
  )
}

export default LandingPage