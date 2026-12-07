import { renderHook, act } from '@testing-library/react'
import useStudyTimer from './useStudyTimer'

const tick = (secs) => act(() => { vi.advanceTimersByTime(secs * 1000) })

describe('useStudyTimer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts idle at 00:00', () => {
    const { result } = renderHook(() => useStudyTimer())
    expect(result.current.mode).toBe('idle')
    expect(result.current.elapsed).toBe(0)
    expect(result.current.display).toBe('00:00')
    expect(result.current.breakDisplay).toBe('00:00')
  })

  it('does not count while idle', () => {
    const { result } = renderHook(() => useStudyTimer())
    tick(10)
    expect(result.current.elapsed).toBe(0)
  })

  it('counts study seconds after start', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    tick(65)
    expect(result.current.mode).toBe('studying')
    expect(result.current.elapsed).toBe(65)
    expect(result.current.studyMin).toBe(1)
    expect(result.current.display).toBe('01:05')
  })

  it('stops counting while paused and continues on resume', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    tick(10)
    act(() => result.current.pause())
    tick(30)
    expect(result.current.mode).toBe('paused')
    expect(result.current.elapsed).toBe(10)
    act(() => result.current.resume())
    tick(5)
    expect(result.current.elapsed).toBe(15)
  })

  it('counts break time separately and does not add it to study time', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    tick(20)
    act(() => result.current.startBreak())
    tick(90)
    expect(result.current.mode).toBe('break')
    expect(result.current.elapsed).toBe(20)
    expect(result.current.breakSecs).toBe(90)
    expect(result.current.breakMin).toBe(1)
    expect(result.current.breakDisplay).toBe('01:30')
  })

  it('returns to studying after endBreak and counts breaks', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    act(() => result.current.startBreak())
    tick(5)
    act(() => result.current.endBreak())
    act(() => result.current.startBreak())
    act(() => result.current.endBreak())
    tick(3)
    expect(result.current.mode).toBe('studying')
    expect(result.current.breakCount).toBe(2)
    expect(result.current.elapsed).toBe(3)
    expect(result.current.breakSecs).toBe(5)
  })

  it('reset clears everything and stops counting', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    tick(10)
    act(() => result.current.startBreak())
    tick(10)
    act(() => result.current.reset())
    tick(10)
    expect(result.current).toMatchObject({ mode: 'idle', elapsed: 0, breakSecs: 0, breakCount: 0, display: '00:00' })
  })

  it('shows hours once study time reaches an hour', () => {
    const { result } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    tick(3600 + 62)
    expect(result.current.display).toBe('01:01:02')
  })

  it('keeps action callbacks stable between ticks', () => {
    const { result } = renderHook(() => useStudyTimer())
    const { start, pause, reset } = result.current
    act(() => result.current.start())
    tick(3)
    expect(result.current.start).toBe(start)
    expect(result.current.pause).toBe(pause)
    expect(result.current.reset).toBe(reset)
  })

  it('clears its interval on unmount', () => {
    const { result, unmount } = renderHook(() => useStudyTimer())
    act(() => result.current.start())
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
