import { useEffect, useRef, useState } from 'react'

const LETTERS = ['A', 'B', 'C', 'D']

const QuizQuestion = ({ data, sending, onSubmit }) => {
  const [selected, setSelected] = useState(null)
  const [left, setLeft] = useState(data.seconds_left)
  const expired = useRef(false)

  useEffect(() => {
    const endsAt = data.receivedAt + data.seconds_left * 1000
    const timer = setInterval(
      () => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))),
      250,
    )
    return () => clearInterval(timer)
  }, [data.receivedAt, data.seconds_left])

  useEffect(() => {
    if (left > 0 || expired.current) return
    expired.current = true
    onSubmit(selected)
  }, [left, selected, onSubmit])

  const last = data.position + 1 === data.total

  const submit = (event) => {
    event.preventDefault()
    if (selected !== null) onSubmit(selected)
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={submit}>
      <div className="flex items-end justify-between gap-4 border-b border-line-strong pb-4">
        <h1 className="text-h2">
          Question {data.position + 1} of {data.total}
        </h1>
        <p className="flex flex-col items-end">
          <span className="team-number">{left}</span>
          <span className="text-small text-muted">seconds left</span>
        </p>
      </div>
      {left <= 10 && (
        <p role="status" className="tag tag-full self-start">
          Time almost up
        </p>
      )}
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-4 whitespace-pre-wrap wrap-anywhere">{data.question}</legend>
        {data.code && (
          <pre className="overflow-x-auto border border-line-strong bg-surface p-4 font-mono">
            <code>{data.code}</code>
          </pre>
        )}
        {data.options.map((option, index) => (
          <label key={LETTERS[index]} className="event-option">
            <input
              type="radio"
              name="option"
              className="checkbox"
              checked={selected === index}
              onChange={() => setSelected(index)}
            />
            <span className="min-w-0 whitespace-pre-wrap wrap-anywhere">
              {LETTERS[index]}. {option}
            </span>
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        className="btn btn-primary self-end"
        disabled={selected === null}
        aria-busy={sending}
      >
        {sending ? 'Saving…' : last ? 'Finish quiz' : 'Submit answer'}
      </button>
    </form>
  )
}

export default QuizQuestion
