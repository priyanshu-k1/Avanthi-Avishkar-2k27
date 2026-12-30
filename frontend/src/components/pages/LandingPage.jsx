import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getResultsStatus } from '../../utils/publicApi'
import Backdrop from '../landing/Backdrop.jsx'
import Header from '../landing/Header.jsx'
import LandingHero from '../landing/LandingHero.jsx'
import RegistrationForm from '../registration/RegistrationForm.jsx'
import './landing.css'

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
      
    </div>
  )
}

export default LandingPage