import { flushSync } from 'react-dom'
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
    | 'event'
    | 'journeys'
    | 'gallery'
    | 'compare'
    | 'measure'
    | 'play'
    | 'surprise'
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
  event: 'event',
  tours: 'journeys',
  pictures: 'gallery',
  compare: 'compare',
  numbers: 'measure',
  play: 'play',
  surprise: 'surprise',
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
// The address as the pages go by it. While something moves quickly, such as a
// slider, the bar of the browser follows a little later.
let address = location.hash
let cached = '',
  route: Route
export function read(): Route {
  if (cached === address && route) return route
  cached = address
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
  // Two large views stood beside the games once.
  if (head === 'play' && ['alive', 'scale'].includes(parts[0]))
    route = {
      scene: 'compare',
      parts: [],
      query: new URLSearchParams({ tab: parts[0] }),
    }
  if (route.scene === 'world' && /^(today|-?\d+)$/.test(parts[0]))
    lastMap = address
  return route
}
// The map as it was left, so that its door leads back to it.
export let lastMap: string | undefined
// Which of the three doors a page is behind. The front page stands before them.
export function door({ scene, parts }: Route) {
  if (scene === 'world')
    return /^(today|-?\d+)$/.test(parts[0] ?? '') ? 'Map' : undefined
  if (scene === 'about' || scene === 'surprise') return undefined
  return scene === 'play' ? 'Play' : 'Library'
}
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((f) => f())
// Browsers refuse an address that changes too often, Safari from about a
// hundred times in half a minute. Quick changes are therefore written together.
const PACE = 320
let written = -PACE,
  later = 0
function write() {
  clearTimeout(later)
  later = 0
  if (address === location.hash) return
  written = performance.now()
  try {
    history.replaceState(history.state, '', address || '#/')
  } catch {
    // Too often after all. The page goes on, and the next change tries again.
  }
}
addEventListener('pagehide', write)
// Every step in the browser's history keeps the address it was opened from. A
// panel can then be closed by going back, and leaves no dead step behind.
const from = () => (history.state as { from?: string } | null)?.from
if (!history.state) history.replaceState({}, '')
// The address on its way back, until the browser has moved there. Whatever is
// asked for in between comes after it.
let leaving: { hash: string; late: number; then?: () => void } | undefined
function back() {
  if (!leaving) return
  const { hash, late, then } = leaving
  clearTimeout(late)
  leaving = undefined
  // The step below may have moved on since this one was opened from it. A step
  // without a state is a new one: somebody typed another address.
  if (history.state) note(hash)
  then?.()
}
addEventListener('popstate', back)
// A link opens its page at the top. Back and Forward keep their own place.
let fresh = 0
const top = () => scrollTo({ top: 0, behavior: 'instant' }),
  follow = () => {
    clearTimeout(fresh)
    // A link that led nowhere must not count for the next step.
    fresh = window.setTimeout(() => (fresh = 0), 1000)
  }
addEventListener(
  'click',
  (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>(
      'a[href^="#/"]',
    )
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
    write()
    if (leaving) {
      e.preventDefault()
      visit(a.hash)
    } else if (a.hash === address) top()
    else follow()
  },
  true,
)
// How a page gives way to another one: from the map, to it, or neither.
export type Way = 'from' | 'to' | 'on'
type Pass = (change: () => void, way: Way) => void
let pass: Pass = (change) => change()
export const passing = (f: Pass) => void (pass = f)
// Pages are told apart by this. A step, a filter or an open panel is no page.
const sheet = ({ scene, parts }: Route) =>
  ['play', 'profile', 'event', 'time'].includes(scene)
    ? scene + '/' + parts[0]
    : scene
// A swipe back on a phone has moved the page already.
let swiped = false
addEventListener('popstate', (e) => {
  swiped = !!(e as { hasUAVisualTransition?: boolean }).hasUAVisualTransition
})
// How far down each page was left. The browser puts it back too early when the
// page before it is still on its way out.
const depth = new Map<string, number>()
let busy = false
addEventListener('scroll', () => busy || depth.set(address, scrollY), {
  passive: true,
})
addEventListener('hashchange', (e) => {
  // Only a step made by a link has no state yet.
  if (!history.state) history.replaceState({ from: new URL(e.oldURL).hash }, '')
  clearTimeout(later)
  later = 0
  const old = read()
  // A link leaves the page as it stands. On a slow device the last scrolling
  // may not have been told yet.
  if (fresh && !busy) depth.set(address, scrollY)
  address = location.hash
  const now = read(),
    down = fresh ? 0 : depth.get(address),
    change = () => {
      busy = false
      // The page has to stand before it can be scrolled.
      flushSync(tell)
      if (down !== undefined) scrollTo({ top: down, behavior: 'instant' })
    }
  clearTimeout(fresh)
  fresh = 0
  if (swiped || sheet(old) === sheet(now)) change()
  else {
    busy = true
    pass(
      change,
      old.scene === 'world' ? 'from' : now.scene === 'world' ? 'to' : 'on',
    )
  }
  swiped = false
})
export function useRoute() {
  return useSyncExternalStore((f) => {
    listeners.add(f)
    return () => void listeners.delete(f)
  }, read)
}
// This page's address with some of its settings changed.
export function here(change: Record<string, string | undefined>) {
  const [path, search] = (address || '#/').split('?'),
    q = new URLSearchParams(search)
  for (const [k, v] of Object.entries(change))
    if (v === undefined) q.delete(k)
    else q.set(k, v)
  return path + (q.size ? '?' + q : '')
}
// Record a small change in the address without adding a history entry.
export function note(hash: string) {
  if (leaving) leaving.hash = hash
  else if (address !== hash) {
    // It is still the same page, as far down as before.
    depth.set(hash, depth.get(address) ?? 0)
    address = hash
    const due = written + PACE - performance.now()
    if (due <= 0) write()
    else later ||= window.setTimeout(write, due)
    tell()
  }
}
// Go on to something the Back button can close again.
export function enter(hash: string) {
  if (leaving) leaving.then = () => enter(hash)
  else if (address !== hash) {
    write()
    history.pushState({ from: address }, '', hash)
    address = hash
    tell()
  }
}
// Return to an address. If this step was opened from there, it is a step back.
export function shut(hash: string) {
  if (leaving || address === hash || from() !== hash) return note(hash)
  write()
  leaving = { hash, late: window.setTimeout(back, 800) }
  history.back()
}
export function visit(hash: string) {
  if (leaving) leaving.then = () => visit(hash)
  else if (address === hash) top()
  else {
    write()
    follow()
    location.hash = hash
  }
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
