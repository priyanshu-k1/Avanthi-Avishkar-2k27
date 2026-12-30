const ROUTES = [
  'M40 -20V240L110 310V620L40 690V920',
  'M110 -20V130L40 200V470L110 540V920',
  'M1330 -20V300L1400 370V920',
  'M1400 -20V180L1330 250V640L1400 710V920',
]

const NODES = [
  [40, 240],
  [110, 540],
  [1330, 300],
  [1400, 710],
]

const Backdrop = () => (
  <svg
    className="backdrop-art"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    {ROUTES.map((route) => (
      <path key={route} d={route} className="backdrop-route loop" />
    ))}
    {NODES.map(([x, y]) => (
      <rect key={`${x}-${y}`} x={x - 6} y={y - 6} width="12" height="12" className="backdrop-node loop" />
    ))}
  </svg>
)

export default Backdrop
