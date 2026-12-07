import { useState, useEffect, useCallback } from 'react'

function fmt(secs) {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  return h > 0
    ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
    : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

export default function useStudyTimer() {
  const [mode, setMode]         = useState('idle')   // idle | studying | break | paused
  const [elapsed, setElapsed]   = useState(0)        // study seconds
  const [breakSecs, setBreak]   = useState(0)        // break seconds
  const [breakCount, setBreakCount] = useState(0)

  // Only run an interval while the clock is actually counting
  useEffect(() => {
    if (mode !== 'studying' && mode !== 'break') return
    const inc = mode === 'studying' ? setElapsed : setBreak
    const id  = setInterval(() => inc(v => v + 1), 1000)
    return () => clearInterval(id)
  }, [mode])

  // Stable callbacks so memoized children don't re-render every tick
  const start      = useCallback(() => setMode('studying'), [])
  const pause      = useCallback(() => setMode('paused'), [])
  const resume     = useCallback(() => setMode('studying'), [])
  const startBreak = useCallback(() => { setMode('break'); setBreakCount(c => c + 1) }, [])
  const endBreak   = useCallback(() => setMode('studying'), [])
  const reset      = useCallback(() => { setMode('idle'); setElapsed(0); setBreak(0); setBreakCount(0) }, [])

  return {
    mode, elapsed, breakSecs, breakCount,
    studyMin:  Math.floor(elapsed / 60),
    breakMin:  Math.floor(breakSecs / 60),
    display:   fmt(elapsed),
    breakDisplay: fmt(breakSecs),
    start, pause, resume, startBreak, endBreak, reset
  }
}
