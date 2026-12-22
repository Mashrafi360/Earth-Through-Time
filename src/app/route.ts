import { useSyncExternalStore } from 'react'
import { MODERN, timeline } from '../dates'
import { periodOf, periods } from '../time/periods'

export type Route = {
  scene:
    | 'world'
    | 'explore'
    | 'time'
    | 'people'
    | 'profile'
    | 'journeys'
    | 'gallery'
    | 'compare'
    | 'measure'
    | 'play'
    | 'about'
  parts: string[]
  query: URLSearchParams
}
const names: Record<string, Route['scene']> = {
  '': 'world',
  at: 'world',
  explore: 'explore',
  time: 'time',
  people: 'people',
  profile: 'profile',
  tours: 'journeys',
  pictures: 'gallery',
  compare: 'compare',
  numbers: 'measure',
  play: 'play',
  about: 'about',
  // Names these pages had before. Saved links still open them.
  ages: 'explore',
  library: 'people',
  discover: 'journeys',
  journeys: 'journeys',
  archive: 'gallery',
  gallery: 'gallery',
  study: 'measure',
}
let cached = '',
  route: Route
export function read(): Route {
  if (cached === location.hash && route) return route
  cached = location.hash
  const [path, search = ''] = cached.replace(/^#\/?/, '').split('?'),
    [head = '', ...parts] = path.split('/').map((p) => {
      try {
        return decodeURIComponent(p)
      } catch {
        return p
      }
    }),
    query = new URLSearchParams(search)
  route = {
    scene: Object.hasOwn(names, head) ? names[head] : 'world',
    parts,
    query,
  }
  // The old timeline was one long page. Its chapters are pages of their own.
  if (head === 'ages') {
    const y = Number(query.get('y')),
      id = y ? periodOf(y).id : query.get('p')
    if (periods.some((p) => p.id === id))
      route = { scene: 'time', parts: [id!], query }
  }
  if (route.scene === 'world' && parts[0]) lastMap = location.hash
  return route
}
// The map as it was left, so that its door leads back to it.
export let lastMap: string | undefined
// Which of the three doors a page is behind.
export function door({ scene, query }: Route) {
  if (scene === 'world') return 'Map'
  if (scene === 'about') return undefined
  return scene === 'play' ||
    (scene === 'compare' &&
      !['societies', 'places', 'stats', 'empires'].includes(
        query.get('tab') ?? '',
      ))
    ? 'Play'
    : 'Explore'
}
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((f) => f())
// A link opens its page at the top. Back and Forward keep their own place.
let fresh = false
addEventListener(
  'click',
  (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>(
      'a[href^="#/"]',
    )
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (a.hash === location.hash) scrollTo({ top: 0, behavior: 'instant' })
    else {
      fresh = true
      setTimeout(() => (fresh = false), 200)
    }
  },
  true,
)
addEventListener('hashchange', () => {
  tell()
  if (fresh) scrollTo({ top: 0, behavior: 'instant' })
  fresh = false
})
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
  fresh = true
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
