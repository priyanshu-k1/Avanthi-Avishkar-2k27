import { getStatusTag } from '../../utils/events'

const StatusTag = ({ event }) => {
  const { label, className } = getStatusTag(event)

  return <span className={className}>{label}</span>
}

export default StatusTag
