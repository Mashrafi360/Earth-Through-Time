import { useSyncExternalStore } from 'react'
// The window size once it has settled. Pages use it to seat the planet again
// after a turn of the phone. A small change in height is the browser's address
// bar sliding away, which should not move anything.
let now = innerWidth + 'x' + innerHeight,
  [w, h] = [innerWidth, innerHeight]
const listeners = new Set<() => void>()
let timer = 0
addEventListener('resize', () => {
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (innerWidth === w && Math.abs(innerHeight - h) < 120) return
    w = innerWidth
    h = innerHeight
    now = w + 'x' + h
    listeners.forEach((f) => f())
  }, 140)
})
export const useSize = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => void listeners.delete(f)
    },
    () => now,
  )
