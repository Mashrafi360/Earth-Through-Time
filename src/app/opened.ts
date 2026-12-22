import { useSyncExternalStore } from 'react'
// What this reader has opened so far. It stays in this browser and is only used
// to tick things off and to surprise with something new.
export type Key = `${'event' | 'thing' | 'people'}/${string}`
const NAME = 'ett-seen'
const load = () => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(NAME) ?? '[]')
    return new Set(Array.isArray(list) ? (list as Key[]) : [])
  } catch {
    return new Set<Key>()
  }
}
let seen: ReadonlySet<Key> = load()
const listeners = new Set<() => void>()
function keep(next: ReadonlySet<Key>) {
  seen = next
  listeners.forEach((f) => f())
  try {
    localStorage.setItem(NAME, JSON.stringify([...next]))
  } catch {
    // Private windows may refuse. The ticks then last as long as the page.
  }
}
export const mark = (key: Key) => {
  if (!seen.has(key)) keep(new Set([...seen, key]))
}
export const forget = () => keep(new Set())
export const opened = () => seen
export const useSeen = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => void listeners.delete(f)
    },
    () => seen,
  )
