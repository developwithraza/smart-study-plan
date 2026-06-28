import { useState, useEffect, useRef, useCallback } from 'react'

export default function useStudyTimer() {
  const [mode, setMode]         = useState('idle')   // idle | studying | break | paused
  const [elapsed, setElapsed]   = useState(0)        // study seconds
  const [breakSecs, setBreak]   = useState(0)        // break seconds
  const [breakCount, setBreakCount] = useState(0)
  const intervalRef = useRef(null)

  const tick = useCallback(() => {
    if (mode === 'studying') setElapsed(e => e + 1)
    if (mode === 'break')    setBreak(b => b + 1)
  }, [mode])

  useEffect(() => {
    intervalRef.current = setInterval(tick, 1000)
    return () => clearInterval(intervalRef.current)
  }, [tick])

  const start  = () => setMode('studying')
  const pause  = () => setMode('paused')
  const resume = () => setMode('studying')
  const startBreak = () => { setMode('break'); setBreakCount(c => c + 1) }
  const endBreak   = () => setMode('studying')

  const reset  = () => { setMode('idle'); setElapsed(0); setBreak(0); setBreakCount(0) }

  const fmt = (secs) => {
    const h = Math.floor(secs / 3600)
    const m = Math.floor((secs % 3600) / 60)
    const s = secs % 60
    return h > 0
      ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  }

  return {
    mode, elapsed, breakSecs, breakCount,
    studyMin:  Math.floor(elapsed / 60),
    breakMin:  Math.floor(breakSecs / 60),
    display:   fmt(elapsed),
    breakDisplay: fmt(breakSecs),
    start, pause, resume, startBreak, endBreak, reset
  }
}
