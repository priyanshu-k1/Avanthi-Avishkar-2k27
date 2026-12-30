import { useState } from 'react'
import { apiRequest } from '../../utils/api'
import ConfirmDialog from './ConfirmDialog'

const EventControls = ({ event, onSaved }) => {
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(null)
  const [error, setError] = useState('')

  const save = async (body) => {
    setConfirm(null)
    setError('')
    setSaving(body)
    try {
      const data = await apiRequest(`/events/${event.id}/status`, { method: 'PATCH', body })
      onSaved(data.event)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(null)
    }
  }

  const changeStatus = ({ target }) => {
    if (target.value === 'archived') return setConfirm('archive')
    save({ status: target.value })
  }

  const toggleRegistration = () => {
    if (saving) return
    if (event.registration_open) return setConfirm('close')
    save({ registration_open: true })
  }

  const registrationSaving = saving?.registration_open !== undefined
  let registrationLabel = event.registration_open ? 'Close registration' : 'Open registration'
  if (registrationSaving) registrationLabel = saving.registration_open ? 'Opening…' : 'Closing…'

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-4">
        <label className="field">
          <span className="field-label">{saving?.status ? 'Saving status…' : 'Status'}</span>
          <select
            className="input"
            value={event.status}
            disabled={saving !== null}
            onChange={changeStatus}
          >
            <option value="draft">Not live</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <button
          type="button"
          className={event.registration_open ? 'btn btn-critical' : 'btn btn-secondary'}
          aria-busy={registrationSaving}
          onClick={toggleRegistration}
        >
          {registrationLabel}
        </button>
      </div>
      <p className="field-help">
        An event is listed for registration only when it is active, registration is open and the
        deadline has not passed.
      </p>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}

      {confirm === 'close' && (
        <ConfirmDialog
          title="Close registration?"
          message={`Students will not be able to register for ${event.name}.`}
          confirmLabel="Close registration"
          onConfirm={() => save({ registration_open: false })}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm === 'archive' && (
        <ConfirmDialog
          title="Archive event?"
          message={`${event.name} will be removed from public listings.`}
          confirmLabel="Archive event"
          onConfirm={() => save({ status: 'archived' })}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}

export default EventControls
