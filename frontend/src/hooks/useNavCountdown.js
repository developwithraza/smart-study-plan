import { useState, useEffect } from 'react'

function nowSecs() {
  const n = new Date()
  return n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds()
}

export default function useNavCountdown(targetMins) {
  const [secs, setSecs] = useState(0)

  useEffect(() => {
    if (targetMins == null) { setSecs(0); return }
    const targetSecs = targetMins * 60
    const update = () => {
      const diff = targetSecs - nowSecs()
      setSecs(diff > 0 ? diff : 0)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [targetMins])

  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60

  const display = h > 0
    ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
    : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`

  return { secs, display }
}
