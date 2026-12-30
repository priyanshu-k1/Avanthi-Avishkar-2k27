const StepHeading = ({ number, title, done }) => (
  <div className="step-heading">
    <span className={done ? 'step-mark step-mark-done' : 'step-mark'} aria-hidden="true">
      {done ? (
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path d="M5 12l5 5 9-10" pathLength="1" className="draw" />
        </svg>
      ) : (
        number
      )}
    </span>
    <h3 className="text-h3">{title}</h3>
    {done && <span className="meta ml-auto">Done</span>}
  </div>
)

export default StepHeading
