import { useEffect, useId, useRef } from 'react'

const ConfirmDialog = ({
  title,
  message,
  confirmLabel,
  confirmClassName = 'btn btn-critical btn-admin',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const cancel = (event) => {
    event.preventDefault()
    onCancel()
  }

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onCancel={cancel}>
      <h2 id={titleId} className="text-h3">
        {title}
      </h2>
      <p className="mt-2 wrap-anywhere">{message}</p>
      <div className="dialog-actions">
        <button type="button" className="btn btn-secondary btn-admin" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className={confirmClassName} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

export default ConfirmDialog