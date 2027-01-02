import { useLocation, useSearchParams } from 'react-router-dom'
import AllocationsTab from './AllocationsTab'
import EventControls from './EventControls'
import EventForm from './EventForm'
import ParticipantsTable from './ParticipantsTable'
import QuizTab from './QuizTab'
import StatusTag from './StatusTag'

const TABS = [
  { id: 'participants', label: 'Participants' },
  { id: 'allocations', label: 'Allocations' },
  { id: 'setup', label: 'Setup' },
]

const EventDetail = ({ event, onSaved }) => {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const isQuiz = /quiz/i.test(`${event.name} ${event.category ?? ''}`)
  const tabs = isQuiz ? [...TABS, { id: 'quiz', label: 'Quiz' }] : TABS
  const tab = tabs.find(({ id }) => id === params.get('tab'))?.id ?? 'participants'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-h2 wrap-anywhere">{event.name}</h2>
        <StatusTag event={event} />
      </div>

      <EventControls event={event} onSaved={onSaved} />

      <div role="tablist" className="tabs">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setParams({ tab: id }, { replace: true })}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        id="panel-participants"
        role="tabpanel"
        aria-labelledby="tab-participants"
        hidden={tab !== 'participants'}
      >
        <ParticipantsTable
          key={event.id}
          eventId={event.id}
          eventName={event.name}
          onSaved={onSaved}
        />
      </div>
      <div
        id="panel-allocations"
        role="tabpanel"
        aria-labelledby="tab-allocations"
        hidden={tab !== 'allocations'}
      >
        {tab === 'allocations' && <AllocationsTab event={event} />}
      </div>
      <div id="panel-setup" role="tabpanel" aria-labelledby="tab-setup" hidden={tab !== 'setup'}>
        <EventForm event={event} created={state?.created} onSaved={onSaved} />
      </div>
      {isQuiz && (
        <div id="panel-quiz" role="tabpanel" aria-labelledby="tab-quiz" hidden={tab !== 'quiz'}>
          {tab === 'quiz' && <QuizTab eventId={event.id} />}
        </div>
      )}
    </div>
  )
}

export default EventDetail