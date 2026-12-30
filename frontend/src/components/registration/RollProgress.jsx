const RollProgress = ({ count, total }) => (
  <div className="flex items-center gap-3">
    <span className="roll-track" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < count ? 'roll-cell roll-cell-on' : 'roll-cell'} />
      ))}
    </span>
    <span className="meta shrink-0">
      {count} of {total} digits
    </span>
  </div>
)

export default RollProgress
