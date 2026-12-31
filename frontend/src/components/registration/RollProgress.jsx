const getCellClass = (index, count, wrongIndex) => {
  if (index === wrongIndex) return 'roll-cell roll-cell-on border-primary! bg-primary!'
  return index < count ? 'roll-cell roll-cell-on' : 'roll-cell'
}

const RollProgress = ({ count, total, wrongIndex }) => (
  <div className="flex items-center gap-3">
    <span className="roll-track" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={getCellClass(index, count, wrongIndex)} />
      ))}
    </span>
    <span className="meta shrink-0">
      {count} of {total} digits
    </span>
  </div>
)

export default RollProgress