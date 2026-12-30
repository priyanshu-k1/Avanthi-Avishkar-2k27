import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../../utils/api'
import { toDeadline, toInputValue } from '../../utils/events'

const FieldError = ({ id, message }) =>
  message ? (
    <span id={id} className="field-error">
      <span className="field-error-prefix">Error:</span> {message}
    </span>
  ) : null

const EventForm = ({ event, created = false, onSaved }) => {
  const [values, setValues] = useState(() => ({
    name: event?.name ?? '',
    description: event?.description ?? '',
    category: event?.category ?? '',
    team_size: String(event?.team_size ?? ''),
    registration_deadline: toInputValue(event?.registration_deadline),
  }))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(created ? { type: 'success', message: 'Saved.' } : null)
  const errorRef = useRef(null)

  useEffect(() => {
    if (result?.type === 'error') errorRef.current.focus()
  }, [result])

  const change = ({ target }) =>
    setValues((current) => ({ ...current, [target.name]: target.value }))

  const validate = (form) => {
    const next = {}
    const teamSize = Number(values.team_size)
    if (!values.name.trim()) next.name = 'Enter the event name.'
    if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 100000) {
      next.team_size = 'Enter a whole number from 1 to 100000.'
    }
    if (form.elements.registration_deadline.validity.badInput) {
      next.registration_deadline = 'Enter both a date and a time, or clear the field.'
    }
    return next
  }

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    if (saving) return

    const next = validate(submitEvent.currentTarget)
    setErrors(next)
    setResult(null)
    if (Object.keys(next).length > 0) return

    const body = {
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      team_size: Number(values.team_size),
      max_participants: null,
      registration_deadline: toDeadline(values.registration_deadline),
      ...(!event && { status: 'draft', registration_open: false }),
    }

    setSaving(true)
    try {
      const data = await apiRequest(event ? `/events/${event.id}` : '/events', {
        method: event ? 'PATCH' : 'POST',
        body,
      })
      setResult({ type: 'success', message: 'Saved.' })
      onSaved(data.event)
    } catch (failure) {
      setResult({ type: 'error', message: failure.message })
    } finally {
      setSaving(false)
    }
  }

  const fieldProps = (name) => ({
    name,
    id: name,
    className: 'input',
    value: values[name],
    onChange: change,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  let submitLabel = event ? 'Save changes' : 'Create event'
  if (saving) submitLabel = event ? 'Saving…' : 'Creating…'

  return (
    <form className="flex max-w-form flex-col gap-4" noValidate onSubmit={submit}>
      {result?.type === 'error' && (
        <div ref={errorRef} tabIndex={-1} role="alert" className="banner banner-error">
          <p>{result.message}</p>
        </div>
      )}
      {result?.type === 'success' && (
        <div role="status" className="banner banner-success">
          <p>{result.message}</p>
        </div>
      )}

      <fieldset className="flex min-w-0 flex-col gap-4" disabled={saving}>
        <div className="field">
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input {...fieldProps('name')} maxLength={100} />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <div className="field">
          <label htmlFor="description" className="field-label">
            Description
          </label>
          <textarea {...fieldProps('description')} maxLength={1000} />
        </div>
        <div className="field">
          <label htmlFor="category" className="field-label">
            Category
          </label>
          <input {...fieldProps('category')} maxLength={50} />
        </div>
        <div className="field">
          <label htmlFor="team_size" className="field-label">
            Team size
          </label>
          <input {...fieldProps('team_size')} type="number" inputMode="numeric" min={1} />
          <FieldError id="team_size-error" message={errors.team_size} />
        </div>
        <div className="field">
          <label htmlFor="registration_deadline" className="field-label">
            Registration deadline (IST)
          </label>
          <input {...fieldProps('registration_deadline')} type="datetime-local" />
          <span className="field-help">Leave blank for no deadline.</span>
          <FieldError id="registration_deadline-error" message={errors.registration_deadline} />
        </div>
      </fieldset>

      <button type="submit" className="btn btn-primary btn-admin self-start" aria-busy={saving}>
        {submitLabel}
      </button>
    </form>
  )
}

export default EventForm
