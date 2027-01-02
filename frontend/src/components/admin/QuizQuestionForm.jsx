import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../../utils/api'

const LETTERS = ['A', 'B', 'C', 'D']

const QuizQuestionForm = ({ path, question, onSaved, onCancel }) => {
  const [text, setText] = useState(question.question ?? '')
  const [code, setCode] = useState(question.code ?? '')
  const [options, setOptions] = useState(question.options ?? ['', '', '', ''])
  const [correct, setCorrect] = useState(question.correct_option ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const first = useRef(null)

  useEffect(() => {
    first.current.focus()
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      await apiRequest(question.id ? `${path}/${question.id}` : path, {
        method: question.id ? 'PUT' : 'POST',
        body: { question: text, code, options, correct_option: correct },
      })
      onSaved()
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  return (
    <form className="card flex max-w-form flex-col gap-4" noValidate onSubmit={submit}>
      <label className="field">
        <span className="field-label">Question</span>
        <textarea
          ref={first}
          className="input"
          value={text}
          onChange={({ target }) => setText(target.value)}
        />
      </label>
      <label className="field">
        <span className="field-label">Code (optional)</span>
        <textarea
          className="input font-mono"
          spellCheck="false"
          value={code}
          onChange={({ target }) => setCode(target.value)}
        />
      </label>
      <p className="field-help">Select the circle next to the correct option.</p>
      {LETTERS.map((letter, index) => (
        <div key={letter} className="flex items-center gap-3">
          <input
            type="radio"
            name="correct"
            className="size-5 shrink-0 accent-primary"
            aria-label={`Option ${letter} is correct`}
            checked={correct === index}
            onChange={() => setCorrect(index)}
          />
          <input
            className="input"
            aria-label={`Option ${letter}`}
            placeholder={`Option ${letter}`}
            value={options[index]}
            onChange={({ target }) =>
              setOptions((current) =>
                current.map((value, at) => (at === index ? target.value : value)),
              )
            }
          />
        </div>
      ))}
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}
      <div className="flex gap-3">
        <button type="submit" className="btn btn-secondary btn-admin" aria-busy={saving}>
          {saving ? 'Saving…' : 'Save question'}
        </button>
        <button type="button" className="btn btn-secondary btn-admin" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default QuizQuestionForm
