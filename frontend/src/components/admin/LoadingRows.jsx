const LoadingRows = ({ label }) => (
  <div role="status">
    <p className="loading p-3">{label}</p>
    {[0, 1, 2, 3].map((row) => (
      <div key={row} className="placeholder-row" />
    ))}
  </div>
)

export default LoadingRows
