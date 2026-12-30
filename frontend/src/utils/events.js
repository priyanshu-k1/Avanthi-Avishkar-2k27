const IST_OFFSET = 5.5 * 60 * 60 * 1000

const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Kolkata',
})

export const formatDateTime = (value) => {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(value)).map((part) => [part.type, part.value]),
  )
  return `${parts.day} ${parts.month}, ${parts.hour}:${parts.minute} IST`
}

export const toInputValue = (value) =>
  value ? new Date(Date.parse(value) + IST_OFFSET).toISOString().slice(0, 16) : ''

export const toDeadline = (value) => (value ? `${value}:00+05:30` : null)

export const getStatusTag = (event) => {
  if (event.status === 'archived') return { label: 'Archived', className: 'tag tag-archived' }
  if (event.status === 'draft') return { label: 'Not live', className: 'tag tag-not-live' }
  if (event.status === 'completed') return { label: 'Completed', className: 'tag tag-completed' }

  const deadlinePassed =
    event.registration_deadline !== null &&
    Date.parse(event.registration_deadline) <= Date.now()

  if (!event.registration_open || deadlinePassed) {
    return { label: 'Closed', className: 'tag tag-closed' }
  }
  if (event.is_full) return { label: 'Full', className: 'tag tag-full' }
  return { label: 'Open', className: 'tag tag-open' }
}
