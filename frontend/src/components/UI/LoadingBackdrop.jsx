import { motion, useReducedMotion } from 'motion/react'

const ROWS = Array.from({ length: 12 }, (_, index) => index)
const TILES = Array.from({ length: 12 }, (_, index) => index)
const WIDTHS = ['w-32', 'w-24', 'w-36', 'w-20', 'w-28']

const Tile = ({ row, index }) => {
  const live = (row * 5 + index) % 11 === 3
  const number = String(((row * 7 + index) % 24) + 1).padStart(2, '0')

  return (
    <div
      className={`flex w-56 shrink-0 items-start gap-4 border-r border-b border-l-4 border-r-line border-b-line p-4 ${
        live ? 'border-l-primary bg-surface' : 'border-l-transparent'
      }`}
    >
      <span
        className={`font-mono text-team-no tabular-nums ${live ? 'text-primary' : 'text-line-strong'}`}
      >
        {number}
      </span>
      <div className="flex flex-col gap-3 pt-1">
        {[0, 1, 2].map((member) => (
          <div key={member} className="flex items-center gap-2">
            <span
              className={`size-2 border border-line-strong ${
                (row + index + member) % 2 ? 'bg-line-strong' : ''
              }`}
            />
            <span className={`h-1 bg-line ${WIDTHS[(row + index * 2 + member) % WIDTHS.length]}`} />
          </div>
        ))}
      </div>
    </div>
  )
}

const LoadingBackdrop = ({ paused }) => {
  const reduceMotion = useReducedMotion()
  const still = paused || reduceMotion

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {ROWS.map((row) => (
        <motion.div
          key={row}
          className="flex h-28 w-max"
          initial={false}
          animate={still ? undefined : { x: row % 2 ? ['-50%', '0%'] : ['0%', '-50%'] }}
          transition={{ duration: 60 + (row % 4) * 15, ease: 'linear', repeat: Infinity }}
        >
          {[0, 1].map((copy) =>
            TILES.map((index) => <Tile key={`${copy}-${index}`} row={row} index={index} />),
          )}
        </motion.div>
      ))}
    </div>
  )
}

export default LoadingBackdrop