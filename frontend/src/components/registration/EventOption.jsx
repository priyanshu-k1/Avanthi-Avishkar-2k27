import { formatDateTime } from '../../utils/events'

const MAX_PIPS = 10

const EventOption = ({ event, checked, onToggle }) => (
  <label className="event-option">
    <span className="tick-box">
      <input
        type="checkbox"
        className="checkbox"
        checked={checked}
        disabled={event.is_full}
        onChange={() => onToggle(event.id)}
      />
      {checked && (
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d="M4 10l4 4 8-8" pathLength="1" className="draw" />
        </svg>
      )}
    </span>
    <span className="flex min-w-0 flex-col gap-1 wrap-anywhere">
      <span className="font-display text-h3 font-bold">{event.name}</span>
      {event.category && <span className="card-category">{event.category}</span>}
      <span className="data">Team size {event.team_size}</span>
      <span className="pips" aria-hidden="true">
        {Array.from({ length: Math.min(event.team_size, MAX_PIPS) }, (_, index) => (
          <span key={index} className="pip" style={{ animationDelay: `${index * 60}ms` }} />
        ))}
      </span>
      {event.registration_deadline && (
        <span className="meta color-control"
        style={{ color: 'red' }}>
          Closes {formatDateTime(event.registration_deadline)}
        </span>
      )}
      {event.is_full && <span className="tag tag-full self-start">Full</span>}
    </span>
  </label>
)

export default EventOption