import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { getActivePlan } from '../api/api'
import { useAuth } from './AuthContext'

const PlanContext = createContext()

const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

function timeToMins(t) {
  if (!t) return 0
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function nowMins() {
  const n = new Date()
  return n.getHours() * 60 + n.getMinutes()
}

function getSlotStatus(slot, now) {
  if (slot.completed) return 'completed'
  const start = timeToMins(slot.startTime)
  const end   = timeToMins(slot.endTime)
  if (now >= end)   return 'missed'   // time passed, not done
  if (now >= start) return 'active'   // currently in this slot window
  return 'upcoming'
}

export function PlanProvider({ children }) {
  const { user } = useAuth()
  const [plan, setPlan]       = useState(null)
  const [now,  setNow]        = useState(nowMins)
  const [loading, setLoading] = useState(true)
  const fetchedToken          = useRef(undefined)

  const refresh = useCallback(() => {
    const token = localStorage.getItem('token')
    fetchedToken.current = token
    if (!token) { setPlan(null); setLoading(false); return }
    getActivePlan()
      .then(({ data }) => setPlan(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Fetch on mount, and again only when the logged-in account changes (login / logout)
  const userId = user?._id
  useEffect(() => {
    if (localStorage.getItem('token') !== fetchedToken.current) refresh()
  }, [userId, refresh])

  // Tick every 30s, but only trigger a re-render when the minute actually changes
  useEffect(() => {
    const id = setInterval(() => setNow(nowMins()), 30000)
    return () => clearInterval(id)
  }, [])

  const todayName = WEEKDAYS[new Date().getDay()]

  const value = useMemo(() => {
    const todaySlots = (plan?.slots || [])
      .filter(s => s.day === todayName && !s.isBreak)
      .map(s => ({ ...s, status: getSlotStatus(s, now) }))

    const missedSlots    = todaySlots.filter(s => s.status === 'missed')
    const activeSlot     = todaySlots.find(s => s.status === 'active')
    const nextSlot       = todaySlots.find(s => s.status === 'upcoming')
    const completedToday = todaySlots.filter(s => s.status === 'completed')
    const missedSubjects = [...new Set(missedSlots.map(s => s.subject))]

    // Minutes-of-day target for the navbar countdown
    const countdownTarget = activeSlot
      ? timeToMins(activeSlot.endTime)   // countdown to end of current session
      : nextSlot
        ? timeToMins(nextSlot.startTime) // countdown to start of next session
        : null

    return {
      plan, setPlan, refresh, loading,
      todaySlots, missedSlots, missedSubjects,
      activeSlot, nextSlot, completedToday,
      countdownTarget, now,
    }
  }, [plan, now, todayName, loading, refresh])

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>
}

export const usePlan = () => useContext(PlanContext)
