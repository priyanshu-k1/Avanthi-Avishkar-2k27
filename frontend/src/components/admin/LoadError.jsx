const LoadError = ({ message, onRetry }) => (
  <div role="alert" className="banner banner-error">
    <p>{message}</p>
    <button type="button" className="btn btn-secondary btn-admin" onClick={onRetry}>
      Try again
    </button>
  </div>
)

export default LoadError
