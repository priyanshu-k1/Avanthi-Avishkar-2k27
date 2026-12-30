import { useEffect, useRef } from 'react'

const CONTACTS = [
  { name: 'Priyanshu Kumar', phone: '9302771737' },
  { name: 'Prashant Singh', phone: '6303912523' },
]

const SupportModal = ({ isOpen, onClose }) => {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="support-modal-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto border border-line-strong bg-surface p-0 text-left text-ink backdrop:bg-scrim"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 id="support-modal-title" className="text-h3">
          Facing issues?
        </h2>
        <p className="text-muted">Reach out to us for any assistance you may need.</p>
        <ul className="flex flex-col gap-3">
          {CONTACTS.map(({ name, phone }) => (
            <li key={phone}>
              <a
                href={`tel:+91${phone}`}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-control border border-control px-4 py-3 transition-colors hover:border-ink hover:bg-canvas active:bg-canvas"
              >
                <span className="font-semibold">{name}</span>
                <span className="font-mono text-data tabular-nums">{phone}</span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-secondary w-full" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  )
}

export default SupportModal