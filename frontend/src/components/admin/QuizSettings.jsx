import { useState } from 'react'
import { apiRequest } from '../../utils/api'

const FIELDS = [
  { name: 'start_code', label: 'Start code', fallback: '' },
  { name: 'question_count', label: 'Questions per student', fallback: 30 },
  { name: 'seconds_per_question', label: 'Seconds per question', fallback: 60 },
  { name: 'duration_minutes', label: 'Total time limit (minutes)', fallback: 60 },
  { name: 'winner_count', label: 'Students selected', fallback: 20 },
]

const QuizSettings = ({ eventId, settings, onSaved }) => {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      FIELDS.map(({ name, fallback }) => [name, String(settings?.[name] ?? fallback)]),
    ),
  )
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const open = Boolean(settings?.is_open)

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setMessage(null)
    const body = Object.fromEntries(
      FIELDS.map(({ name }) => [
        name,
        name === 'start_code' ? values[name].trim() : Number(values[name]),
      ]),
    )
    try {
      const data = await apiRequest(`/quiz/${eventId}`, { method: 'PUT', body })
      onSaved(data.settings)
      setMessage({ type: 'success', text: 'Saved.' })
    } catch (failure) {
      setMessage({ type: 'error', text: failure.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="flex max-w-form flex-col gap-4" noValidate onSubmit={submit}>
      <h3 className="text-h3">Settings</h3>
      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2" disabled={open || saving}>
        {FIELDS.map(({ name, label }) => (
          <label key={name} className="field">
            <span className="field-label">{label}</span>
            <input
              className="input"
              type={name === 'start_code' ? 'text' : 'number'}
              maxLength={20}
              value={values[name]}
              onChange={({ target }) =>
                setValues((current) => ({ ...current, [name]: target.value }))
              }
            />
          </label>
        ))}
      </fieldset>
      {message && (
        <div role="status" className={`banner ${message.type === 'error' ? 'banner-error' : 'banner-success'}`}>
          <p>{message.text}</p>
        </div>
      )}
      <button
        type="submit"
        className={`btn btn-admin self-start ${settings ? 'btn-secondary' : 'btn-primary'}`}
        disabled={open}
        aria-busy={saving}
      >
        {saving ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  )
}

export default QuizSettings
