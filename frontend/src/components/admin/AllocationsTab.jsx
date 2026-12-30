import { useEffect, useState } from 'react'
import { apiRequest } from '../../utils/api'
import { formatDateTime } from '../../utils/events'
import TeamCard from '../teams/TeamCard'
import ConfirmDialog from './ConfirmDialog'
import LoadError from './LoadError'
import LoadingRows from './LoadingRows'

const StatusLabel = ({ status }) =>
  status === 'published' ? (
    <span className="tag tag-published">Published</span>
  ) : (
    <span className="tag tag-draft">Draft</span>
  )

const blockedReason = (event) => {
  if (!['active', 'completed'].includes(event.status)) {
    return 'Teams can be generated only for active or completed events.'
  }
  const deadlinePassed =
    event.registration_deadline !== null && Date.parse(event.registration_deadline) <= Date.now()
  if (event.status === 'active' && event.registration_open && !deadlinePassed) {
    return 'Close registration before generating teams.'
  }
  if (event.registered_count === 0) return 'There are no registrations to allocate.'
  return ''
}

const Preview = ({ id, isLatest, isLive, eventName, onPublished }) => {
  const [result, setResult] = useState(null)
  const [run, setRun] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest(`/allocations/${id}`, { signal: controller.signal })
      .then(({ allocation }) => setResult({ allocation }))
      .catch((failure) => {
        if (!controller.signal.aborted) setResult({ error: failure.message })
      })

    return () => controller.abort()
  }, [id, run])

  if (!result) return <LoadingRows label="Loading teams" />

  if (result.error) {
    const retry = () => {
      setResult(null)
      setRun((value) => value + 1)
    }
    return <LoadError message={result.error} onRetry={retry} />
  }

  const { allocation } = result
  const draft = allocation.status === 'draft'

  const publish = async () => {
    setConfirm(false)
    setError('')
    setSaving(true)
    try {
      const data = await apiRequest(`/allocations/${id}/publish`, { method: 'POST' })
      setResult({ allocation: data.allocation })
      onPublished()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  let note = `Published ${allocation.published_at && formatDateTime(allocation.published_at)}. `
  note += isLive ? 'Students see this version.' : 'A newer version has replaced this one.'
  if (draft) note = 'Draft. Students cannot see this.'

  return (
    <div
      className={`flex flex-col gap-4 ${draft ? 'allocation-draft' : 'allocation-published'}`}
    >
      <h3 className="text-h3">Version {allocation.version}</h3>
      <p>{note}</p>
      <p className="data">
        {allocation.team_count} teams, {allocation.participant_count} participants
      </p>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}
      <div className="team-grid">
        {allocation.teams.map((team) => (
          <TeamCard key={team.team_number} team={team} />
        ))}
      </div>
      {draft && isLatest && (
        <div className="action-bar">
          <span className="data">Version {allocation.version}</span>
          <button
            type="button"
            className="btn btn-primary btn-admin"
            aria-busy={saving}
            onClick={() => !saving && setConfirm(true)}
          >
            {saving ? 'Publishing…' : `Publish version ${allocation.version}`}
          </button>
        </div>
      )}
      {confirm && (
        <ConfirmDialog
          title={`Publish version ${allocation.version}?`}
          message={`${eventName}: ${allocation.team_count} teams, ${allocation.participant_count} participants. A published version cannot be changed.`}
          confirmLabel={`Publish version ${allocation.version}`}
          confirmClassName="btn btn-primary btn-admin"
          cancelLabel="Keep as draft"
          onConfirm={publish}
          onCancel={() => setConfirm(false)}
        />
      )}
    </div>
  )
}

const AllocationsTab = ({ event }) => {
  const [list, setList] = useState(null)
  const [run, setRun] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest(`/events/${event.id}/allocations`, { signal: controller.signal })
      .then(({ allocations }) => setList({ allocations }))
      .catch((failure) => {
        if (!controller.signal.aborted) setList({ error: failure.message })
      })

    return () => controller.abort()
  }, [event.id, run])

  const reload = () => setRun((value) => value + 1)

  if (!list) return <LoadingRows label="Loading allocations" />

  if (list.error) {
    const retry = () => {
      setList(null)
      reload()
    }
    return <LoadError message={list.error} onRetry={retry} />
  }

  const { allocations } = list
  const latest = allocations[0]
  const live = allocations.find((item) => item.status === 'published')
  const selected = allocations.find((item) => item.id === selectedId) ?? latest
  const reason = blockedReason(event)
  const hasDraft = latest?.status === 'draft'

  const generate = async () => {
    if (generating) return
    setError('')
    setGenerating(true)
    try {
      const { allocation } = await apiRequest(`/events/${event.id}/allocations`, {
        method: 'POST',
      })
      setSelectedId(allocation.id)
      reload()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setGenerating(false)
    }
  }

  let generateLabel = latest ? 'Generate new draft' : 'Generate draft'
  if (generating) generateLabel = 'Generating…'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          className={`btn btn-admin ${hasDraft ? 'btn-secondary' : 'btn-primary'}`}
          disabled={Boolean(reason)}
          aria-busy={generating}
          onClick={generate}
        >
          {generateLabel}
        </button>
        {reason && <p className="field-help">{reason}</p>}
      </div>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}

      {!selected && (
        <div className="empty-state">
          <h3 className="text-h3">No allocations yet</h3>
          <p>Generate a draft to preview the teams.</p>
        </div>
      )}

      {selected && (
        <>
          <Preview
            key={`${selected.id}-${selected.status}`}
            id={selected.id}
            isLatest={selected.id === latest.id}
            isLive={selected.id === live?.id}
            eventName={event.name}
            onPublished={reload}
          />
          <div className="table-wrap">
            <table className="table table-compact whitespace-nowrap">
              <thead>
                <tr>
                  <th scope="col">Version</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">
                    Teams
                  </th>
                  <th scope="col" className="num">
                    Participants
                  </th>
                  <th scope="col">Generated by</th>
                  <th scope="col">Generated at</th>
                  <th scope="col">Published at</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((item) => (
                  <tr key={item.id} aria-selected={item.id === selected.id}>
                    <td className="data">v{item.version}</td>
                    <td>
                      <StatusLabel status={item.status} />
                    </td>
                    <td className="num">{item.team_count}</td>
                    <td className="num">{item.participant_count}</td>
                    <td>{item.generated_by ?? 'Unknown'}</td>
                    <td className="data">{formatDateTime(item.created_at)}</td>
                    <td className="data">
                      {item.published_at ? formatDateTime(item.published_at) : 'Not published'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-row"
                        onClick={() => setSelectedId(item.id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default AllocationsTab
