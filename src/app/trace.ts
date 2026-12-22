import { overlay, still } from './director'
// Draw the line along its stops, from one to another. Returns a way to stop.
export function trace(from: number, to: number, time: number) {
  if (still.matches) {
    overlay?.set({ chainTo: to })
    return
  }
  let frame = 0
  const start = performance.now(),
    step = (now: number) => {
      const t = Math.min(1, (now - start) / time),
        e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      overlay?.set({ chainTo: from + (to - from) * e })
      if (t < 1) frame = requestAnimationFrame(step)
    }
  overlay?.set({ chainTo: from })
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}
