import { useState } from 'react'
import Backdrop from '../landing/Backdrop.jsx'
import LandingHero from '../landing/LandingHero.jsx'
import RegistrationForm from '../registration/RegistrationForm.jsx'
import './landing.css'

const LandingPage = () => {
  const [paused, setPaused] = useState(false)

  return (
    <div className={paused ? 'landing motion-paused' : 'landing'}>
      <Backdrop />
      <main className="page page-form flex flex-col gap-8">
        <LandingHero paused={paused} onToggleMotion={() => setPaused((value) => !value)} />
        <RegistrationForm />
      </main>
    </div>
  )
}

export default LandingPage