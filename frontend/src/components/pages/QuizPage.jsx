import { useCallback, useEffect, useRef, useState } from 'react'
import QuizEntry from '../quiz/QuizEntry'
import QuizQuestion from '../quiz/QuizQuestion'
import { sendQuizAnswer, sendTabSwitch } from '../../utils/publicApi'
import { FEST_NAME, YEAR } from '../../utils/constants'

const stamp = (state) => ({ ...state, receivedAt: Date.now() })

const QuizPage = () => {
  const [student, setStudent] = useState(null)
  const [quiz, setQuiz] = useState(null)
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState(null)
  const busy = useRef(false)

  const token = quiz?.token
  const position = quiz?.position
  const running = Boolean(quiz && !quiz.finished)

  useEffect(() => {
    if (!running) return
    const report = () => {
      if (document.hidden) sendTabSwitch(token).catch(() => {})
    }
    document.addEventListener('visibilitychange', report)
    return () => document.removeEventListener('visibilitychange', report)
  }, [running, token])

  const send = useCallback(async (body) => {
    if (busy.current) return
    busy.current = true
    setSending(true)
    setFailure(null)
    try {
      setQuiz(stamp(await sendQuizAnswer(body)))
    } catch (error) {
      setFailure({ message: error.message, body })
    } finally {
      busy.current = false
      setSending(false)
    }
  }, [])

  const submit = useCallback(
    (selected) => send({ token, position, selected }),
    [send, token, position],
  )

  const begin = (found, state) => {
    setStudent(found)
    setFailure(null)
    setQuiz(stamp(state))
  }

  const finish = (found) => {
    setStudent(found)
    setQuiz({ finished: true })
  }

  const restart = () => {
    setQuiz(null)
    setFailure(null)
  }

  const renderBody = () => {
    if (!quiz) {
      return (
        <>
          <h1 className="text-h1">
            {FEST_NAME} {YEAR} quiz
          </h1>
          <QuizEntry onStart={begin} onFinished={finish} />
        </>
      )
    }
    if (quiz.finished) {
      return (
        <div role="status" className="banner banner-success">
          <h1 className="text-h2">Quiz completed successfully</h1>
          <p className="wrap-anywhere">
            Thank you, {student.name}. Hold tight, we’ll publish the results as soon as possible.
          </p>
        </div>
      )
    }
    return (
      <>
        <p className="text-small text-muted wrap-anywhere">
          {student.name}, <span className="font-mono">{student.roll_number}</span>, {student.batch}
        </p>
        {failure && (
          <div role="alert" className="banner banner-error">
            <p>{failure.message}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-secondary" onClick={() => send(failure.body)}>
                Try again
              </button>
              <button type="button" className="btn btn-secondary" onClick={restart}>
                Start again
              </button>
            </div>
          </div>
        )}
        <QuizQuestion key={quiz.receivedAt} data={quiz} sending={sending} onSubmit={submit} />
      </>
    )
  }

  return <main className="page page-form flex flex-col gap-6">{renderBody()}</main>
}

export default QuizPage
