import { Link } from 'react-router-dom'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'
import StatusTag from './StatusTag'

const EventList = ({ status, events, error, selectedId, onRetry }) => (
  <>
    <div className="flex items-center justify-between gap-3 border-b border-line-strong p-3">
      <h2 className="text-h3">Events</h2>
      <Link to="/admin/events/new" className="btn btn-secondary btn-admin">
        New event
      </Link>
    </div>

    {status === 'loading' && <LoadingRows label="Loading events" />}
    {status === 'failed' && <LoadError message={error} onRetry={onRetry} />}
    {status === 'ready' && events.length === 0 && (
      <div className="empty-state m-3">
        <h3 className="text-h3">No events yet</h3>
        <p>Create an event to get started.</p>
      </div>
    )}
    {status === 'ready' && events.length > 0 && (
      <ul>
        {events.map((event) => (
          <li key={event.id}>
            <Link
              to={`/admin/events/${event.id}`}
              className="admin-item py-2"
              aria-current={event.id === selectedId ? 'true' : undefined}
            >
              <span className="min-w-0 wrap-anywhere">
                <span className="block text-label">{event.name}</span>
                <span className="meta">{event.registered_count} registered</span>
              </span>
              <StatusTag event={event} />
            </Link>
          </li>
        ))}
      </ul>
    )}
  </>
)

export default EventList
