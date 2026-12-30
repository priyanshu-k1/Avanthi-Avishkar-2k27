import { EVENT_DATE} from '../../utils/constants'
import DispatchBoard from './DispatchBoard.jsx'
// FEST_NAME, YEAR
const LandingHero = ({ paused, onToggleMotion }) => (
  <header className="hero rise">
    <div className="flex items-center justify-between gap-4">
      <img src="/avishkar-logo.svg" alt="" width="64" height="64" />
      <button type="button" className="btn btn-secondary btn-admin motion-toggle" onClick={onToggleMotion}>
        {paused ? 'Play motion' : 'Pause motion'}
      </button>
    </div>
    {/* <h1 className="wordmark">
      {FEST_NAME} <span className="text-primary">{YEAR}</span>
    </h1> */}
    <p className="data">Technical fest, {EVENT_DATE}</p>
    <DispatchBoard />
    <p className="text-muted">Pick your events. Teams are drawn at random for each one.</p>
  </header>
)

export default LandingHero
