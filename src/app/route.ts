import { useSyncExternalStore } from 'react'
import { MODERN, timeline } from '../dates'

export type Route = {
  scene:
    | 'world'
    | 'ages'
    | 'profile'
    | 'journeys'
    | 'gallery'
    | 'compare'
    | 'measure'
    | 'about'
  parts: string[]
  query: URLSearchParams
}
const names: Record<string, Route['scene']> = {
  '': 'world',
  at: 'world',
  ages: 'ages',
  library: 'ages',
  profile: 'profile',
  discover: 'journeys',
  journeys: 'journeys',
  archive: 'gallery',
  gallery: 'gallery',
  compare: 'compare',
  study: 'measure',
  about: 'about',
}
let cached = '',
  route: Route
export function read(): Route {
  if (cached === location.hash && route) return route
  cached = location.hash
  const [path, query = ''] = cached.replace(/^#\/?/, '').split('?'),
    [head = '', ...parts] = path.split('/').map((p) => {
      try {
        return decodeURIComponent(p)
      } catch {
        return p
      }
    })
  route = {
    scene: Object.hasOwn(names, head) ? names[head] : 'world',
    parts,
    query: new URLSearchParams(query),
  }
  return route
}
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((f) => f())
addEventListener('hashchange', tell)
export function useRoute() {
  return useSyncExternalStore((f) => {
    listeners.add(f)
    return () => void listeners.delete(f)
  }, read)
}
// Record a small change in the address without adding a history entry.
export function note(hash: string) {
  if (location.hash === hash) return
  history.replaceState(history.state, '', hash)
  tell()
}
export const visit = (hash: string) => {
  location.hash = hash
}
export const at = (year: number, code?: number) =>
  '#/at/' +
  (year === MODERN ? 'today' : year) +
  (code === undefined ? '' : '/' + code)
export const stops = [...timeline, MODERN]
export function yearOf(text?: string) {
  if (text === 'today') return MODERN
  const n = Number(text)
  return text && stops.includes(n) ? n : undefined
}
