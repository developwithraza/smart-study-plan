import { renderHook, act } from '@testing-library/react'
import useNavCountdown from './useNavCountdown'

const at = (h, m, s = 0) => new Date(2026, 11, 7, h, m, s)

describe('useNavCountdown', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns 0 / 00:00 for a null target', () => {
    vi.setSystemTime(at(10, 0))
    const { result } = renderHook(() => useNavCountdown(null))
    expect(result.current).toEqual({ secs: 0, display: '00:00' })
  })

  it('counts down to a target later today in MM:SS', () => {
    vi.setSystemTime(at(10, 0, 30))
    const { result } = renderHook(() => useNavCountdown(10 * 60 + 5)) // 10:05
    expect(result.current.secs).toBe(270)
    expect(result.current.display).toBe('04:30')
  })

  it('uses HH:MM:SS when an hour or more remains', () => {
    vi.setSystemTime(at(8, 0))
    const { result } = renderHook(() => useNavCountdown(9 * 60 + 30))
    expect(result.current.display).toBe('01:30:00')
  })

  it('ticks every second', () => {
    vi.setSystemTime(at(10, 0))
    const { result } = renderHook(() => useNavCountdown(10 * 60 + 1))
    act(() => { vi.advanceTimersByTime(5000) })
    expect(result.current.display).toBe('00:55')
  })

  it('stops at zero instead of going negative', () => {
    vi.setSystemTime(at(10, 0, 58))
    const { result } = renderHook(() => useNavCountdown(10 * 60 + 1))
    act(() => { vi.advanceTimersByTime(5000) })
    expect(result.current).toEqual({ secs: 0, display: '00:00' })
  })

  it('returns zero for a target already in the past', () => {
    vi.setSystemTime(at(12, 0))
    const { result } = renderHook(() => useNavCountdown(9 * 60))
    expect(result.current.secs).toBe(0)
  })

  it('resets to zero when the target becomes null', () => {
    vi.setSystemTime(at(10, 0))
    const { result, rerender } = renderHook(({ t }) => useNavCountdown(t), { initialProps: { t: 11 * 60 } })
    expect(result.current.secs).toBe(3600)
    rerender({ t: null })
    expect(result.current.secs).toBe(0)
  })
})
