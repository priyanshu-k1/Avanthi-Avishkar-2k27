import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { RotateCw } from 'lucide-react'
import logo from '../../assets/avishkar-logo.svg'
import { FEST_NAME,YEAR } from '../../utils/constants'
import LoadingBackdrop from '../UI/LoadingBackdrop.jsx'
import collegeLogo from '../../assets/avanthiLogo.webp'
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
const MAX_ATTEMPTS = 10
const TIMEOUT_MS = 8000
const RETRY_DELAY_MS = 3000
const INITIAL_DELAY_MS = 2000

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const LoadingPage = ({ children }) => {
  const [status, setStatus] = useState('loading')
  const [run, setRun] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let cancelled = false

    const connect = async () => {
      await wait(INITIAL_DELAY_MS)
      for (let attempt = 1; attempt <= MAX_ATTEMPTS && !cancelled; attempt += 1) {
        try {
          const response = await fetch(`${API_URL}/api/health`, {
            cache: 'no-store',
            signal: AbortSignal.timeout(TIMEOUT_MS),
          })
          if (response.ok) {
            if (!cancelled) setStatus('ready')
            return
          }
        } catch (error) {
          console.warn(error.message)
        }
        if (attempt < MAX_ATTEMPTS) await wait(RETRY_DELAY_MS)
      }
      if (!cancelled) setStatus('failed')
    }

    connect()

    return () => {
      cancelled = true
    }
  }, [run])

  const retry = () => {
    setStatus('loading')
    setRun((value) => value + 1)
  }

  if (status === 'ready') return children

  const failed = status === 'failed'

  return (
    <main className="relative grid min-h-dvh grid-cols-1 grid-rows-[1fr_auto_1fr] justify-items-center px-4">
      <div className="relative z-99999 -mt-8 flex w-full flex-col items-center justify-center gap-3 px-4 text-center sm:-mt-16 sm:flex-row sm:gap-4">
        <img src={collegeLogo} alt="College Logo" className="size-14 shrink-0 sm:size-20" />
        <h1 className="min-w-0 text-display wrap-break-word">
          {FEST_NAME} <span className="text-primary">{YEAR}</span>
        </h1>
      </div>
      <LoadingBackdrop paused={failed} />
      <div className="relative row-start-2 grid size-45 place-items-center border rounded-full  bg-canvas *:col-start-1 *:row-start-1">
        
        <motion.svg
          viewBox="0 0 100 100"
          className="size-44"
          aria-hidden="true"
          animate={failed || reduceMotion ? { rotate: 0 } : { rotate: 360 }}
          transition={
            failed || reduceMotion
              ? { duration: 0 }
              : { duration: 1.4, ease: 'linear', repeat: Infinity }
          }
        >
          <circle cx="50" cy="50" r="48" fill="none" strokeWidth="1.5" className="stroke-line" />
          {!failed && (
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              strokeWidth="1.5"
              pathLength="100"
              strokeDasharray="22 78"
              className="stroke-primary"
            />
          )}
        </motion.svg>
        <img src={logo} alt={FEST_NAME} className="size-28 object-contain" />
      </div>
      
      <div className="relative row-start-3 flex w-full max-w-form flex-col items-center gap-4 pt-8">
        
        {failed ? (
          <div
            role="alert"
            tabIndex={-1}
            ref={(node) => node?.focus()}
            className="banner banner-error"
          >
            <p>
              <span className="font-semibold">Error:</span> The server is not responding. Check your
              connection and try again.
            </p>
            <button type="button" className="btn btn-primary" onClick={retry}>
              <RotateCw className="size-5" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className=" rounded-full border border-line-strong  bg-canvas px-4 py-2">
            Connecting to server…
          </p>
        )}
      </div>
    </main>
  )
}

export default LoadingPage