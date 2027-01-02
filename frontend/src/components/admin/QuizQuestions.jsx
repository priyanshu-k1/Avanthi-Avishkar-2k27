import { useEffect, useState } from 'react'
import { apiRequest } from '../../utils/api'
import ConfirmDialog from './ConfirmDialog'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'
import QuizQuestionForm from './QuizQuestionForm'

const LETTERS = ['A', 'B', 'C', 'D']

const QuizQuestions = ({ eventId, locked, onCount }) => {
  const path = `/quiz/${eventId}/questions`
  const [list, setList] = useState({ status: 'loading', questions: [] })
  const [run, setRun] = useState(0)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [importing, setImporting] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(path, { signal: controller.signal })
      .then(({ questions }) => {
        setList({ status: 'ready', questions })
        onCount(questions.length)
      })
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setList({ status: 'failed', questions: [], error: failure.message })
        }
      })
    return () => controller.abort()
  }, [path, run, onCount])

  const reload = () => setRun((value) => value + 1)

  const importFile = async ({ target }) => {
    const [file] = target.files
    target.value = ''
    if (!file) return
    setImporting(true)
    setMessage(null)
    try {
      const { added, skipped } = await apiRequest(`${path}/import`, { method: 'POST', body: file })
      setMessage({ type: 'success', text: `Added ${added}. Skipped ${skipped} duplicates.` })
      reload()
    } catch (failure) {
      setMessage({ type: 'error', text: failure.message })
    } finally {
      setImporting(false)
    }
  }

  const remove = async () => {
    const { id } = removing
    setRemoving(null)
    setMessage(null)
    try {
      await apiRequest(`${path}/${id}`, { method: 'DELETE' })
      reload()
    } catch (failure) {
      setMessage({ type: 'error', text: failure.message })
    }
  }

  const saved = () => {
    setEditing(null)
    reload()
  }

  if (list.status === 'loading') return <LoadingRows label="Loading questions" />
  if (list.status === 'failed') return <LoadError message={list.error} onRetry={reload} />

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-h3">
        Questions <span className="data">{list.questions.length}</span>
      </h3>
      {locked && <p className="text-muted">Stop the quiz to change questions.</p>}
      <div className="flex flex-wrap items-end gap-3">
        <button
          type="button"
          className="btn btn-secondary btn-admin"
          disabled={locked}
          onClick={() => setEditing({})}
        >
          Add question
        </button>
        <label className="field">
          <span className="field-label">{importing ? 'Importing…' : 'Import JSON file'}</span>
          <input
            type="file"
            accept=".json,application/json"
            disabled={locked || importing}
            onChange={importFile}
          />
        </label>
      </div>
      {message && (
        <div role="status" className={`banner ${message.type === 'error' ? 'banner-error' : 'banner-success'}`}>
          <p>{message.text}</p>
        </div>
      )}
      {editing && !locked && (
        <QuizQuestionForm
          key={editing.id ?? 'new'}
          path={path}
          question={editing}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      )}
      {list.questions.length > 0 && (
        <details>
          <summary className="min-h-11 text-label">Show all questions</summary>
          <ol className="flex flex-col gap-2">
            {list.questions.map((item, index) => (
              <li key={item.id} className="card flex flex-col gap-2">
                <p className="whitespace-pre-wrap wrap-anywhere">
                  {index + 1}. {item.question}
                </p>
                {item.code && <pre className="overflow-x-auto font-mono">{item.code}</pre>}
                <p className="text-muted wrap-anywhere">
                  Answer {LETTERS[item.correct_option]}: {item.options[item.correct_option]}
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    className="btn btn-secondary btn-row"
                    disabled={locked}
                    onClick={() => setEditing(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-row"
                    disabled={locked}
                    onClick={() => setRemoving(item)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </details>
      )}
      {removing && (
        <ConfirmDialog
          title="Delete this question?"
          message={removing.question}
          confirmLabel="Delete question"
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </section>
  )
}

export default QuizQuestions
