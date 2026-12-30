const TEAMS = [0, 1, 2]

const MEMBERS = [
  { team: 0, slot: 0, from: [330, 14] },
  { team: 0, slot: 1, from: [96, 30] },
  { team: 0, slot: 2, from: [510, 8] },
  { team: 1, slot: 0, from: [52, 6] },
  { team: 1, slot: 1, from: [456, 34] },
  { team: 1, slot: 2, from: [180, 12] },
  { team: 2, slot: 0, from: [260, 36] },
  { team: 2, slot: 1, from: [574, 30] },
  { team: 2, slot: 2, from: [392, 40] },
]

const DispatchBoard = () => (
  <svg className="board" viewBox="0 0 640 150" aria-hidden="true" focusable="false">
    <path d="M0 68H640" className="board-route loop" />
    {TEAMS.map((team) => (
      <g key={team} transform={`translate(${team * 220} 84)`}>
        <rect x="1" y="1" width="198" height="62" className="board-frame" />
        <text x="14" y="42" className="board-number">
          {`0${team + 1}`}
        </text>
      </g>
    ))}
    {MEMBERS.map(({ team, slot, from }, index) => {
      const x = team * 220 + 76 + slot * 38
      const y = 105
      return (
        <rect
          key={`${team}-${slot}`}
          x={x}
          y={y}
          width="20"
          height="20"
          className={index % 2 === 0 ? 'board-member board-senior loop' : 'board-member loop'}
          style={{
            '--from-x': `${from[0] - x}px`,
            '--from-y': `${from[1] - y}px`,
            animationDelay: `${index * 90}ms`,
          }}
        />
      )
    })}
  </svg>
)

export default DispatchBoard
