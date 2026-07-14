import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getActivePlan } from '../api/api'

const PlanContext = createContext()

function timeToMins(t) {
  if (!t) return 0
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function nowMins() {
  const n = new Date()
  return n.getHours() * 60 + n.getMinutes()
}

export function PlanProvider({ children }) {
  const [plan, setPlan]       = useState(null)
  const [now,  setNow]        = useState(nowMins())
  const [loading, setLoading] = useState(true)

  // Refresh plan
  const refresh = useCallback(() => {
    if (!localStorage.getItem('token')) { setLoading(false); return }
    getActivePlan()
      .then(({ data }) => setPlan(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // Tick every 30s to update slot statuses
  useEffect(() => {
    const id = setInterval(() => setNow(nowMins()), 30000)
    return () => clearInterval(id)
  }, [])

  const todayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()]

  // All today's non-break slots
  const todaySlots = plan?.slots.filter(s => s.day === todayName && !s.isBreak) || []

  // Slot status helpers
  const getSlotStatus = (slot) => {
    const start = timeToMins(slot.startTime)
    const end   = timeToMins(slot.endTime)
    if (slot.completed)           return 'completed'
    if (now >= end)               return 'missed'      // time passed, not done
    if (now >= start && now < end) return 'active'     // currently in this slot window
    return 'upcoming'
  }

  const slotsWithStatus = todaySlots.map(s => ({ ...s, status: getSlotStatus(s) }))

  const missedSlots    = slotsWithStatus.filter(s => s.status === 'missed')
  const activeSlot     = slotsWithStatus.find(s => s.status === 'active')
  const nextSlot       = slotsWithStatus.find(s => s.status === 'upcoming')
  const completedToday = slotsWithStatus.filter(s => s.status === 'completed')

  // Unique missed subjects (for disabling in timer)
  const missedSubjects = [...new Set(missedSlots.map(s => s.subject))]

  // Seconds until next slot starts (for navbar countdown)
  const countdownTarget = activeSlot
    ? timeToMins(activeSlot.endTime)    // countdown to end of current session
    : nextSlot
      ? timeToMins(nextSlot.startTime)  // countdown to start of next session
      : null

  return (
    <PlanContext.Provider value={{
      plan, setPlan, refresh, loading,
      todaySlots: slotsWithStatus,
      missedSlots,
      missedSubjects,
      activeSlot,
      nextSlot,
      completedToday,
      countdownTarget,
      now,
    }}>
      {children}
    </PlanContext.Provider>
  )
}

export const usePlan = () => useContext(PlanContext)
