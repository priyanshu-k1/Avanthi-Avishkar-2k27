import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getResultsStatus } from '../../utils/publicApi'
import Backdrop from '../landing/Backdrop.jsx'
import Header from '../landing/Header.jsx'
import LandingHero from '../landing/LandingHero.jsx'
import RegistrationForm from '../registration/RegistrationForm.jsx'
import './landing.css'
import { ArrowUpRight } from 'lucide-react'
const PORTFOLIO_URL = 'https://priyanshu-portfolio-v2.vercel.app/'
const LandingPage = () => {
  const [paused, setPaused] = useState(false)
  const [hasResults, setHasResults] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getResultsStatus(controller.signal)
      .then(({ available }) => setHasResults(available))
      .catch((error) => {
        if (!controller.signal.aborted) console.warn(error.message)
      })

    return () => controller.abort()
  }, [])

  return (
    <div className={paused ? 'landing motion-paused flex flex-col' : 'landing flex flex-col'}>
      <Backdrop />
      <Header />
      <main className="page page-form flex flex-1 flex-col gap-8">
        
        <LandingHero paused={paused} onToggleMotion={() => setPaused((value) => !value)} />
        <RegistrationForm />
        {hasResults && (
          <Link to="/results" className="btn btn-secondary">
            Grouping results
          </Link>
        )}
      </main>
      <footer className="flex flex-col gap-3 border-t border-line pt-5 text-small text-muted sm:flex-row sm:items-center sm:justify-between bg-canvas p-5">
            <p>© {new Date().getFullYear()} Avanthi PG College Dilsukhnagar</p>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-line-strong px-5 text-ink transition-colors hover:border-primary hover:bg-primary hover:text-canvas sm:self-auto"
            >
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