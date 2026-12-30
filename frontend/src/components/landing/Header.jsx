import { useRef } from 'react'
import { MotionConfig, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import logo from '../../assets/avanthiLogo.webp'
import { FEST_NAME } from '../../utils/constants'

const COORDINATORS = ['Priyanshu',  'Shreya', 'Prashant', 'Moyeen',
  "Hari Prasad","Manjuna","Divya","Harshitha","Jahnavi"]

const SPECIAL_THANKS = ['Pranusha',"Swetha","Mounika",'Jahnavi',"Thanusri",
   'Sreeja','Sanjana','Harshitha','Shreya',"Zubair","Shiva","Varshini",
   "Ragini","Sucharitha","Gayathri","Niharika","Raga sri","Thanu sri","Rajesh"]

const MIN_PILLS = 12
const LOOP_MS = 20000

const MARQUEE_NAMES = Array.from(
  { length: Math.ceil(MIN_PILLS / SPECIAL_THANKS.length) },
  () => SPECIAL_THANKS,
).flat()

const PORTFOLIO_URL = 'https://priyanshu-portfolio-v2.vercel.app/'

const ThanksPill = ({ name }) => (
  <li className="flex shrink-0 items-center gap-3 rounded-full border border-line bg-canvas/60 py-2 pr-5 pl-2">
    <span
      className="grid size-10 place-items-center rounded-full bg-linear-to-br from-primary to-ink font-display font-extrabold text-canvas"
      aria-hidden="true"
    >
      {name[0].toUpperCase()}
    </span>
    <span className="font-semibold whitespace-nowrap">{name}</span>
  </li>
)

const SpecialThanks = () => {
  const reduceMotion = useReducedMotion()
  const paused = useRef(false)
  const progress = useMotionValue(0)
  const x = useTransform(progress, (value) => `${value}%`)

  useAnimationFrame((_, delta) => {
    if (reduceMotion || paused.current) return
    progress.set((progress.get() - (delta * 50) / LOOP_MS) % 50)
  })

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-center text-h2">Special thanks to</h2>

      <ul className={reduceMotion ? 'flex flex-wrap justify-center gap-3' : 'sr-only'}>
        {SPECIAL_THANKS.map((name) => (
          <ThanksPill key={name} name={name} />
        ))}
      </ul>

      {!reduceMotion && (
        <div
          className="overflow-hidden"
          aria-hidden="true"
          onPointerEnter={() => {
            paused.current = true
          }}
          onPointerLeave={() => {
            paused.current = false
          }}
        >
          <motion.div className="flex w-max" style={{ x }}>
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex gap-3 pr-3">
                {MARQUEE_NAMES.map((name, index) => (
                  <ThanksPill key={index} name={name} />
                ))}
              </ul>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  )
}

const Header = () => (
  <MotionConfig reducedMotion="user">
    <footer className="px-3 pt-16 pb-3 sm:px-6 sm:pb-6">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative isolate mx-auto max-w-public overflow-hidden rounded-[2rem] border border-line bg-surface"
      >
        <div className="pointer-events-none absolute -top-64 -right-48 -z-10 size-144 bg-[radial-gradient(closest-side,rgb(255_87_34/0.4),transparent)]" />
        <div className="pointer-events-none absolute -bottom-72 -left-56 -z-10 size-144 bg-[radial-gradient(closest-side,rgb(255_87_34/0.22),transparent)]" />

        <div className="flex flex-col gap-10 p-6 sm:p-10 lg:p-14">
          <p className="text-center text-balance bg-linear-to-r from-ink via-primary to-primary bg-clip-text font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-extrabold tracking-tight text-transparent">
            {FEST_NAME} 2K27
          </p>

          <div className="-mt-6 flex justify-center">
            <div className="flex items-center gap-3">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-ink p-1">
                <img src={logo} alt="" width="48" height="48" className="size-12 object-contain" />
              </span>
              <p className="font-semibold">Avanthi PG College Dilsukhnagar</p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-center text-h2">Meet the coordinators</h2>
            <ul className="flex flex-wrap justify-center gap-3">
              {COORDINATORS.map((name, index) => (
                <motion.li
                  key={name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="flex items-center gap-3 rounded-full border border-line bg-canvas/60 py-2 pr-5 pl-2 backdrop-blur-[12px]"
                >
                  <span
                    className="grid size-10 place-items-center rounded-full bg-linear-to-br from-primary to-ink font-display font-extrabold text-canvas"
                    aria-hidden="true"
                  >
                    {name[0]}
                  </span>
                  <span className="font-semibold">{name}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <SpecialThanks />

          <div className="flex flex-col gap-3 border-t border-line pt-5 text-small text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Avanthi PG College Dilsukhnagar</p>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-line-strong px-5 text-ink transition-colors hover:border-primary hover:bg-primary hover:text-canvas sm:self-auto"
            >
              Developed by Priyanshu Kumar
              <ArrowUpRight
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </motion.div>
    </footer>
  </MotionConfig>
)

export default Header