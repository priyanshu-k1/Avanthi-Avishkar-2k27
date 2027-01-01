import { useEffect, useRef } from 'react'
import SuccessStamp from './SuccessStamp'

const RegistrationBanner = ({ notice, onDismiss }) => {
  const ref = useRef(null)

  useEffect(() => {
    if (notice) ref.current.focus()
  }, [notice])

  if (!notice) return null

  if (notice.type === 'error') {
    return (
      <div ref={ref} tabIndex={-1} role="alert" className="banner banner-error">
        <p>{notice.message}</p>
      </div>
    )
  }

  return (
    <div ref={ref} tabIndex={-1} role="status" className="banner banner-success">
      <SuccessStamp />
      <p>{notice.message}</p>
      <button type="button" className="btn btn-secondary" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  )
}

export default RegistrationBanner
