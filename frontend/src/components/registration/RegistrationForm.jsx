import { useEffect, useRef, useState } from 'react'
import { createRegistration, getOpenEvents } from '../../utils/publicApi'
import EventOption from './EventOption'
import RollProgress from './RollProgress'
import StepHeading from './StepHeading'
import SuccessStamp from './SuccessStamp'

const EMPTY = { name: '', roll_number: '', batch: '' }
const BATCHES = ['Senior', 'Junior']
const ROLL_LENGTH = 12
const COLLEGE_CODE = '1305'
const COURSE_CODE = '862'
const BATCH_YEARS = { Senior: '25', Junior: '26' }
const MAX_STUDENT_NUMBER = 155

const getRollError = (roll, batch) => {
  if (!COLLEGE_CODE.startsWith(roll.slice(0, 4))) return `Roll number must start with ${COLLEGE_CODE}.`

  const years = batch ? [BATCH_YEARS[batch]] : Object.values(BATCH_YEARS)
  if (!years.some((year) => year.startsWith(roll.slice(4, 6)))) {
    return `Digits 5 and 6 must be ${years.join(' or ')}${batch ? ` for ${batch}` : ''}.`
  }

  if (!COURSE_CODE.startsWith(roll.slice(6, 9))) return `Digits 7 to 9 must be ${COURSE_CODE}.`

  const student = roll.slice(9)
  const tooHigh = Number(student.padEnd(3, '0')) > MAX_STUDENT_NUMBER
  if (student && (tooHigh || student === '000')) {
    return `Last 3 digits must be from 001 to ${MAX_STUDENT_NUMBER}.`
  }

  return ''
}

const FieldError = ({ id, message }) =>
  message ? (
    <span id={id} className="field-error text-primary">
      <span className="field-error-prefix"></span> {message}
    </span>
  ) : null

const RegistrationForm = () => {
  const [list, setList] = useState({ status: 'loading', events: [], error: '' })
  const [run, setRun] = useState(0)
  const [values, setValues] = useState(EMPTY)
  const [selected, setSelected] = useState([])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')
  const [success, setSuccess] = useState(null)
  const failureRef = useRef(null)
  const successRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    getOpenEvents(controller.signal)
      .then(({ events }) => setList({ status: 'ready', events, error: '' }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setList({ status: 'failed', events: [], error: error.message })
        }
      })

    return () => controller.abort()
  }, [run])

  useEffect(() => {
    if (failure) failureRef.current.focus()
  }, [failure])

  useEffect(() => {
    if (success) successRef.current.focus()
  }, [success])

  const reload = () => setRun((value) => value + 1)

  const chosen = list.events.filter((event) => !event.is_full && selected.includes(event.id))

  const change = ({ target }) => {
    const value =
      target.name === 'roll_number' ? target.value.replace(/\D/g, '').slice(0, ROLL_LENGTH) : target.value
    if (target.name === 'roll_number') setErrors((current) => ({ ...current, roll_number: undefined }))
    setValues((current) => ({ ...current, [target.name]: value }))
  }

  const rollError = getRollError(values.roll_number, values.batch)
  const wrongIndex = [...values.roll_number].findIndex((_, index) =>
    getRollError(values.roll_number.slice(0, index + 1), values.batch),
  )
  const rollValid = !rollError && values.roll_number.length === ROLL_LENGTH
  const shownErrors = {
    ...errors,
    roll_number: rollError || (rollValid ? undefined : errors.roll_number),
  }

  const detailsDone = Boolean(values.name.trim() && rollValid && values.batch)

  const toggle = (id) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Enter your full name.'
    if (!rollValid) next.roll_number = rollError || 'Enter your 12-digit roll number.'
    if (!values.batch) next.batch = 'Choose Senior or Junior.'
    if (chosen.length === 0) next.events = 'Select at least one event.'
    return next
  }

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return

    const next = validate()
    setErrors(next)
    setFailure('')
    setSuccess(null)
    if (Object.keys(next).length > 0) return

    setSaving(true)
    try {
      await createRegistration({
        ...values,
        name: values.name.trim(),
        event_ids: chosen.map((item) => item.id),
      })
      setSuccess({ rollNumber: values.roll_number, events: chosen.map((item) => item.name) })
      setValues(EMPTY)
      setSelected([])
      reload()
    } catch (error) {
      setFailure(error.message)
      if (error.status === 409) reload()
    } finally {
      setSaving(false)
    }
  }

  const describe = (name) => ({
    'aria-invalid': shownErrors[name] ? true : undefined,
    'aria-describedby': shownErrors[name] ? `${name}-error` : undefined,
  })

  const renderBody = () => {
    if (list.status === 'loading') {
      return (
        <div role="status">
          <p className="loading">Loading events</p>
          <div className="placeholder-row" />
          <div className="placeholder-row" />
        </div>
      )
    }

    if (list.status === 'failed') {
      return (
        <div role="alert" className="banner banner-error">
          <p>{list.error}</p>
          <button type="button" className="btn btn-secondary" onClick={reload}>
            Try again
          </button>
        </div>
      )
    }

    if (list.events.length === 0) {
      return (
        <div className="empty-state">
          <h3 className="text-h3">Registration is closed</h3>
          <p>No events are open for registration.</p>
        </div>
      )
    }

    return (
      <form className="rise flex flex-col gap-4" noValidate onSubmit={submit}>
        {failure && (
          <div ref={failureRef} tabIndex={-1} role="alert" className="banner banner-error">
            <p>{failure}</p>
          </div>
        )}

        <fieldset className="flex min-w-0 flex-col gap-4" disabled={saving}>
          <StepHeading number="01" title="Your details" done={detailsDone} />

          <div className="field">
            <label htmlFor="name" className="field-label">
              Full name
            </label>
            <input
              id="name"
              name="name"
              className="input"
              autoComplete="name"
              maxLength={100}
              value={values.name}
              onChange={change}
              {...describe('name')}
            />
            <FieldError id="name-error" message={errors.name} />
          </div>

          <div className="field">
            <label htmlFor="roll_number" className="field-label">
              Roll number
            </label>
            <input
              id="roll_number"
              name="roll_number"
              className={shownErrors.roll_number ? 'input font-mono tabular-nums text-primary' : 'input font-mono tabular-nums'}
              inputMode="numeric"
              autoComplete="off"
              value={values.roll_number}
              onChange={change}
              {...describe('roll_number')}
            />
            <RollProgress
              count={values.roll_number.length}
              total={ROLL_LENGTH}
              wrongIndex={wrongIndex}
            />
            <FieldError id="roll_number-error" message={shownErrors.roll_number == null ?null : "Invalid roll number."} />
          </div>

          <fieldset className="field" {...describe('batch')}>
            <legend className="field-label mb-2">Batch</legend>
            <div className="segmented">
              {BATCHES.map((batch) => (
                <label key={batch} className="segment">
                  <input
                    type="radio"
                    name="batch"
                    className="sr-only"
                    value={batch}
                    checked={values.batch === batch}
                    onChange={change}
                  />
                  <span className={`batch ${batch === 'Senior' ? 'batch-senior' : 'batch-junior'}`}>
                    {batch}
                  </span>
                </label>
              ))}
            </div>
            <FieldError id="batch-error" message={errors.batch} />
          </fieldset>

          <fieldset className="min-w-0" {...describe('events')}>
            <legend className="sr-only">Events</legend>
            <StepHeading number="02" title="Pick events" done={chosen.length > 0} />
            <div className="event-grid">
              {list.events.map((event) => (
                <EventOption
                  key={event.id}
                  event={event}
                  checked={!event.is_full && selected.includes(event.id)}
                  onToggle={toggle}
                />
              ))}
            </div>
            <FieldError id="events-error" message={errors.events} />
          </fieldset>
        </fieldset>

        <div className="submit-bar">
          {saving && (
            <svg className="send-route" aria-hidden="true">
              <line x1="0" y1="2" x2="100%" y2="2" />
            </svg>
          )}
          <span className="data">
            {chosen.length} {chosen.length === 1 ? 'event' : 'events'} selected
          </span>
          <button type="submit" className="btn btn-primary" aria-busy={saving}>
            {saving ? 'Registering…' : 'Register'}
          </button>
        </div>
      </form>
    )
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="register-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="register-title" className="text-h2">
          Register
        </h2>
        {list.events.some((event) => !event.is_full) && (
          <span className="live">
            <span className="live-signal loop" aria-hidden="true" />
            Registration open
          </span>
        )}
      </div>
      {success && (
        <div ref={successRef} tabIndex={-1} role="status" className="banner banner-success">
          <SuccessStamp />
          <p>
            Registered {success.rollNumber} for {success.events.join(', ')}.
          </p>
          <button type="button" className="btn btn-secondary" onClick={() => setSuccess(null)}>
            Dismiss
          </button>
        </div>
      )}
      {renderBody()}
    </section>
  )
}

export default RegistrationForm