import { useEffect, useState } from 'react'
import { apiRequest } from '../../utils/api'
import { formatDateTime } from '../../utils/events'
import ConfirmDialog from './ConfirmDialog'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'

const CHECK_TARGET =
  'inline-flex size-8 items-center justify-center has-focus-visible:outline-2 has-focus-visible:outline-ink'

const ParticipantsTable = ({ eventId, eventName, onSaved }) => {
  const [page, setPage] = useState(1)
  const [run, setRun] = useState(0)
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState(() => new Set())
  const [pending, setPending] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')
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

  const chosen = participants.filter(({ roll_number: roll }) => selected.has(roll))
  const allChosen = participants.length > 0 && chosen.length === participants.length

  const toggle = (roll) => {
    const next = new Set(selected)
    if (!next.delete(roll)) next.add(roll)
    setSelected(next)
  }

  const toggleAll = () =>
    setSelected(new Set(allChosen ? [] : participants.map((item) => item.roll_number)))

  const goTo = (next) => {
    setSelected(new Set())
    setError('')
    setPage(next)
  }

  const remove = async () => {
    const targets = pending
    const emptiesLastPage = targets.length === participants.length && page * pageSize >= total
    setPending(null)
    setError('')
    setRemoving(true)
    try {
      await apiRequest(`/events/${eventId}/participants/remove`, {
        method: 'POST',
        body: { roll_numbers: targets.map((item) => item.roll_number) },
      })
      if (emptiesLastPage && page > 1) setPage(page - 1)
      const data = await apiRequest(`/events/${eventId}`).catch(() => null)
      if (data) onSaved(data.event)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSelected(new Set())
      setRun((value) => value + 1)
      setRemoving(false)
    }
  }

  const subject =
    pending?.length === 1
      ? `${pending[0].name} (${pending[0].roll_number})`
      : `${pending?.length} students`

  const before = (page - 1) * pageSize
  const range =
    participants.length > 0
      ? `${before + 1} to ${before + participants.length} of ${total}`
      : `0 of ${total}`

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <p className="data">Total: {total}</p>
        <button
          type="button"
          className="btn btn-critical btn-admin"
          disabled={chosen.length === 0}
          aria-busy={removing}
          onClick={() => !removing && setPending(chosen)}
        >
          {removing ? 'Removing…' : `Remove selected (${chosen.length})`}
        </button>
      </div>
      {error && (
        <div role="alert" className="banner banner-error mb-3">
          <p>{error}</p>
        </div>
      )}
      <div className="table-wrap">
        <table className="table table-compact whitespace-nowrap">
          <thead>
            <tr>
              <th scope="col">
                <label className={CHECK_TARGET}>
                  <input
                    type="checkbox"
                    className="checkbox"
                    aria-label="Select all students on this page"
                    checked={allChosen}
                    disabled={removing}
                    onChange={toggleAll}
                  />
                </label>
              </th>
              <th scope="col" className="num">
                #
              </th>
              <th scope="col">Roll number</th>
              <th scope="col">Name</th>
              <th scope="col">Batch</th>
              <th scope="col">Registered at</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((participant, index) => (
              <tr
                key={participant.roll_number}
                aria-selected={selected.has(participant.roll_number)}
              >
                <td>
                  <label className={CHECK_TARGET}>
                    <input
                      type="checkbox"
                      className="checkbox"
                      aria-label={`Select ${participant.name}`}
                      checked={selected.has(participant.roll_number)}
                      disabled={removing}
                      onChange={() => toggle(participant.roll_number)}
                    />
                  </label>
                </td>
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
                <td>
                  <button
                    type="button"
                    className="btn btn-secondary btn-row"
                    aria-label={`Remove ${participant.name}`}
                    disabled={removing}
                    onClick={() => setPending([participant])}
                  >
                    Remove
                  </button>
                </td>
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
            onClick={() => goTo(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-admin"
            disabled={page * pageSize >= total}
            onClick={() => goTo(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
      {pending && (
        <ConfirmDialog
          title={pending.length === 1 ? 'Remove student?' : 'Remove students?'}
          message={`Remove ${subject} from ${eventName}? They will also be removed from its latest draft and published teams. Anyone with no other events is deleted completely. This cannot be undone.`}
          confirmLabel={pending.length === 1 ? 'Remove student' : `Remove ${pending.length} students`}
          onConfirm={remove}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  )
}

export default ParticipantsTable