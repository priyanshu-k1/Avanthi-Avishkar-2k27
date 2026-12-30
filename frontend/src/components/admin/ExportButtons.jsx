import { useState } from 'react'
import { apiDownload } from '../../utils/api'

const EXPORTS = [
  { id: 'registrations', label: 'Export registrations' },
  { id: 'teams', label: 'Export teams' },
]

const ExportButtons = () => {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const download = async (id) => {
    if (busy) return
    setBusy(id)
    setError('')
    try {
      await apiDownload(`/exports/${id}`, `${id}.xlsx`)
    } catch (failure) {
      setError(failure.message)
    }
    setBusy('')
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-3">
        {EXPORTS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="btn btn-secondary btn-admin"
            aria-busy={busy === id}
            onClick={() => download(id)}
          >
            {busy === id ? 'Exporting…' : label}
          </button>
        ))}
      </div>
      {error && (
        <div role="alert" className="banner banner-error">
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}

export default ExportButtons
