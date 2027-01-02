import { useState } from 'react'
import { getQuizStudent, startQuiz } from '../../utils/publicApi'

const ROLL_LENGTH = 12

const FieldError = ({ id, children }) => (
  <span id={id} className="field-error">
    <span className="field-error-prefix">Error:</span> {children}
  </span>
)

const QuizEntry = ({ onStart, onFinished }) => {
  const [roll, setRoll] = useState('')
  const [code, setCode] = useState('')
  const [found, setFound] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (task) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await task()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const find = (event) => {
    event.preventDefault()
    if (roll.length !== ROLL_LENGTH) return setError('Enter your 12-digit roll number.')
    run(async () => {
      const data = await getQuizStudent(roll)
      if (data.status === 'finished') return onFinished(data.student)
      setFound(data)
    })
  }

  const start = (event) => {
    event.preventDefault()
    if (!code.trim()) return setError('Enter the start code given in the room.')
    run(async () => {
      const state = await startQuiz({ roll_number: roll, start_code: code })
      onStart(found.student, state)
    })
  }

  const back = () => {
    setFound(null)
    setError('')
  }

  if (!found) {
    return (
      <form className="field" noValidate onSubmit={find}>
        <label htmlFor="quiz-roll" className="field-label">
          Roll number
        </label>
        <input
          id="quiz-roll"
          className="input data"
          inputMode="numeric"
          autoComplete="off"
          value={roll}
          onChange={({ target }) => {
            setRoll(target.value.replace(/\D/g, '').slice(0, ROLL_LENGTH))
            setError('')
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'quiz-roll-error' : undefined}
        />
        {error && <FieldError id="quiz-roll-error">{error}</FieldError>}
        <button type="submit" className="btn btn-primary self-start" aria-busy={busy}>
          {busy ? 'Checking…' : 'Continue'}
        </button>
      </form>
    )
  }

  const { student, status, quiz } = found

  return (
    <div className="flex flex-col gap-6">
      <div className="card flex flex-col gap-1">
        <h2 className="text-h2 wrap-anywhere">{student.name}</h2>
        <p className="data">{student.roll_number}</p>
        <p>{student.batch}</p>
      </div>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>
          {quiz.question_count} questions, {quiz.seconds_per_question} seconds for each.
        </li>
        <li>Faster correct answers score more.</li>
        <li>You cannot go back to a question.</li>
        <li>Stay on this tab. Switching tabs is recorded.</li>
      </ul>
      <form className="field" noValidate onSubmit={start}>
        <label htmlFor="quiz-code" className="field-label">
          Start code
        </label>
        <input
          id="quiz-code"
          className="input data"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          maxLength={20}
          value={code}
          onChange={({ target }) => {
            setCode(target.value)
            setError('')
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'quiz-code-error' : undefined}
        />
        {error && <FieldError id="quiz-code-error">{error}</FieldError>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" aria-busy={busy}>
            {busy ? 'Starting…' : status === 'in_progress' ? 'Resume quiz' : 'Start quiz'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={back}>
            Not you? Go back
          </button>
        </div>
      </form>
    </div>
  )
}

export default QuizEntry
