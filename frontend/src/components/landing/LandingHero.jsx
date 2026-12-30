import { useState } from 'react'
import { EVENT_DATE } from '../../utils/constants'
import DispatchBoard from './DispatchBoard.jsx'
import SupportModal from '../UI/supportModal.jsx'

const LandingHero = ({ paused, onToggleMotion }) => {
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)

  return (
    <header className="hero rise">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <img src="/avishkar-logo.svg" alt="" width="64" height="64" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary btn-admin motion-toggle" onClick={onToggleMotion}>
            {paused ? 'Play motion' : 'Pause motion'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-admin"
            aria-haspopup="dialog"
            onClick={() => setIsSupportModalOpen(true)}
          >
            Facing issues?
          </button>
        </div>
      </div>
      <p className="data">Technical fest, {EVENT_DATE}</p>
      <DispatchBoard />
      <p className="text-muted">Pick your events. Teams are drawn at random for each one.</p>
      <SupportModal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} />
    </header>
  )
}

export default LandingHero