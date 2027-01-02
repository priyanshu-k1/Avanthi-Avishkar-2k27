import { useState } from 'react'
import { apiRequest } from '../../utils/api'

const toTime = (ms) => {
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

const QuizResults = ({ eventId, limit }) => {
  const [rows, setRows] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      const { ranking } = await apiRequest(`/quiz/${eventId}/ranking`)
      setRows(ranking)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-h3">Results</h3>
      <button
        type="button"
        className="btn btn-secondary btn-admin self-start"
        aria-busy={loading}
        onClick={load}
      >
        {loading ? 'Loading…' : `Show top ${limit} results`}
      </button>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}
      {rows?.length === 0 && <p>No one has taken the quiz yet.</p>}
      {rows?.length > 0 && (
        <>
          <p className="data">{rows.length} students attempted</p>
          <div className="table-wrap">
            <table className="table table-compact">
              <thead>
                <tr>
                  <th className="num">Rank</th>
                  <th>Roll number</th>
                  <th>Name</th>
                  <th>Batch</th>
                  <th className="num">Correct</th>
                  <th className="num">Score</th>
                  <th className="num">Time</th>
                  <th className="num">Tab switches</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, limit).map((row) => (
                  <tr key={row.student_id}>
                    <td className="num">{row.rank}</td>
                    <td className="roll">{row.roll_number}</td>
                    <td>{row.name}</td>
                    <td>{row.batch}</td>
                    <td className="num">{row.correct_count}</td>
                    <td className="num">{row.score}</td>
                    <td className="num">{toTime(row.time_ms)}</td>
                    <td className="num">{row.tab_switches}</td>
                    <td>{row.finished ? 'Finished' : 'Not finished'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

export default QuizResults
