import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'

const read = () => innerWidth + 'x' + innerHeight
// The window as it is right now. What stands on the globe follows this one, so
// that both always move together.
export const useWindow = () =>
  useSyncExternalStore((f) => {
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, read)

// Does something each time it changes, but not when a page opens.
export function useResize(f: () => void) {
  const now = useRef(f)
  useLayoutEffect(() => {
    now.current = f
  })
  useEffect(() => {
    const run = () => now.current()
    addEventListener('resize', run)
    return () => removeEventListener('resize', run)
  }, [])
}

// The height that is always there. While someone scrolls, the address bar of a
// phone slides away and the window grows, but the page is laid out for this one.
export const low = () => document.documentElement.clientHeight
// The window once it has settled, for pages that scroll. It takes no notice of
// the address bar, which should not move anything there.
const steady = () => innerWidth + 'x' + low()
let now = steady()
const listeners = new Set<() => void>()
let timer = 0,
  sets = 0
// Words measured before their letters came have to be measured again.
document.fonts?.addEventListener('loadingdone', () => {
  now = steady() + ' ' + ++sets
  listeners.forEach((f) => f())
})
addEventListener('resize', () => {
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (now.split(' ')[0] === steady()) return
    now = steady()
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
