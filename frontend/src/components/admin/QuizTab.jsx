import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../utils/api'
import ConfirmDialog from './ConfirmDialog'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'
import QuizQuestions from './QuizQuestions'
import QuizResults from './QuizResults'
import QuizSettings from './QuizSettings'

const QuizTab = ({ eventId }) => {
  const [quiz, setQuiz] = useState({ status: 'loading' })
  const [run, setRun] = useState(0)
  const [count, setCount] = useState(0)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(`/quiz/${eventId}`, { signal: controller.signal })
      .then(({ settings, available_questions: available }) => {
        setCount(available)
        setQuiz({ status: 'ready', settings })
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setQuiz({ status: 'failed', error: failure.message })
      })
    return () => controller.abort()
  }, [eventId, run])

  const saved = useCallback((settings) => setQuiz({ status: 'ready', settings }), [])

  if (quiz.status === 'loading') return <LoadingRows label="Loading quiz" />
  if (quiz.status === 'failed') {
    return (
      <LoadError
        message={quiz.error}
        onRetry={() => {
          setQuiz({ status: 'loading' })
          setRun((value) => value + 1)
        }}
      />
    )
  }

  const { settings } = quiz
  const open = Boolean(settings?.is_open)
  const short = settings ? Math.max(settings.question_count - count, 0) : 0

  const toggle = async () => {
    setConfirming(false)
    setBusy(true)
    setError('')
    try {
      const data = await apiRequest(`/quiz/${eventId}/status`, {
        method: 'PATCH',
        body: { is_open: !open },
      })
      saved(data.settings)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start gap-3">
        <span className={open ? 'tag tag-open' : 'tag tag-closed'}>
          {open ? 'Quiz running' : 'Quiz not running'}
        </span>
        {error && (
          <div role="alert" className="banner banner-error">
            <p>{error}</p>
          </div>
        )}
        {!settings && <p>Save the settings before starting the quiz.</p>}
        {short > 0 && <p>Add {short} more questions to start the quiz.</p>}
        {settings && (
          <button
            type="button"
            className={open ? 'btn btn-critical btn-admin' : 'btn btn-primary btn-admin'}
            disabled={!open && short > 0}
            aria-busy={busy}
            onClick={() => setConfirming(true)}
          >
            {open ? 'Stop quiz' : 'Start quiz'}
          </button>
        )}
      </section>

      <QuizSettings eventId={eventId} settings={settings} onSaved={saved} />
      <QuizQuestions eventId={eventId} locked={open} onCount={setCount} />
      {settings && <QuizResults eventId={eventId} limit={settings.winner_count} />}

      {confirming && (
        <ConfirmDialog
          title={open ? 'Stop the quiz?' : 'Start the quiz?'}
          message={
            open
              ? 'Students who have not finished cannot continue while it is stopped.'
              : `Students can join with the start code ${settings.start_code}.`
          }
          confirmLabel={open ? 'Stop quiz' : 'Start quiz'}
          onConfirm={toggle}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}

export default QuizTab
