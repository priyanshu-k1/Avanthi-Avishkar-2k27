import { useEffect, useState } from 'react'
import { apiRequest } from '../../utils/api'
import { formatDateTime } from '../../utils/events'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'

const ParticipantsTable = ({ eventId }) => {
  const [page, setPage] = useState(1)
  const [run, setRun] = useState(0)
  const [result, setResult] = useState(null)
  const key = `${page}-${run}`

  useEffect(() => {
    const controller = new AbortController()

    apiRequest(`/events/${eventId}/participants?page=${page}`, { signal: controller.signal })
      .then((data) => setResult({ key, data }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, error: error.message })
      })

    return () => controller.abort()
  }, [eventId, page, key])

  if (result?.key !== key) return <LoadingRows label="Loading participants" />

  if (result.error) {
    return <LoadError message={result.error} onRetry={() => setRun((value) => value + 1)} />
  }

  const { participants, total, page_size: pageSize } = result.data

  if (total === 0) {
    return (
      <div className="empty-state">
        <h3 className="text-h3">No registrations yet</h3>
        <p>Allocation is available after students register.</p>
      </div>
    )
  }

  const before = (page - 1) * pageSize
  const range =
    participants.length > 0
      ? `${before + 1} to ${before + participants.length} of ${total}`
      : `0 of ${total}`

  return (
    <div>
      <p className="table-total">Total: {total}</p>
      <div className="table-wrap">
        <table className="table table-compact whitespace-nowrap">
          <thead>
            <tr>
              <th scope="col" className="num">
                #
              </th>
              <th scope="col">Roll number</th>
              <th scope="col">Name</th>
              <th scope="col">Batch</th>
              <th scope="col">Registered at</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((participant, index) => (
              <tr key={participant.roll_number}>
                <td className="num">{before + index + 1}</td>
                <td className="roll">{participant.roll_number}</td>
                <td>{participant.name}</td>
                <td>
                  <span
                    className={
                      participant.batch.toLowerCase() === 'junior'
                        ? 'batch batch-junior'
                        : 'batch batch-senior'
                    }
                  >
                    {participant.batch}
                  </span>
                </td>
                <td className="data">{formatDateTime(participant.registered_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span>{range}</span>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn btn-secondary btn-admin"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-admin"
            disabled={page * pageSize >= total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default ParticipantsTable
