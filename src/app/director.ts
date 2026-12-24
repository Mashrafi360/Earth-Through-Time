import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { Planet } from '../planet/engine'
import { Sheet, type Globe } from '../planet/flat'
import { Overlay, empty } from '../planet/overlay'
import { covers } from './covers'
import type { Geometry, Place } from '../planet/geometry'
import { blank, geometry } from '../planet/geometry'
import type { View } from '../planet/camera'
import { cover, type Age } from '../time/ages'
import { hall, onMap, roomOf } from '../time/rooms'
import { nameOf } from '../data/names'
import type { Territory } from '../data/political'
import { at, lastMap, read, stops, yearOf } from './route'
import { MODERN } from '../dates'
import { slices } from '../world/slices'

// Only the map takes the colour of its age into the night.
onMap(() => read().scene === 'world')
// One planet serves every page. Scenes direct it from here.
export type State = {
  year: number
  // The year of the event being told. It can lie some years away from the map.
  told?: number
  // The year whose age the map is painted in. The games lend it another one.
  paint: number
  geometry?: Geometry
  loading: boolean
  failed?: number
  // It is loaded. The page can now say where it stands.
  ready: boolean
  // It stands there, so it may come into sight.
  placed: boolean
  // It has come into sight.
  seen: boolean
  sheet: boolean
  broken: boolean
  // The ground fills the frame, so controls need solid paper behind them.
  close: boolean
  flat: boolean
  // The page before the map, where the Earth carries every age at once.
  opening: boolean
  // A page lies over all of the planet, so nothing can touch it.
  covered: boolean
}
export const still = matchMedia('(prefers-reduced-motion: reduce)')
// An upright phone. On its side it is laid out like a small, low window.
// The media queries in app.css draw the same line.
export const phone = () =>
  innerWidth < 560 || (innerWidth <= 720 && innerHeight > 560)
// Text goes under the planet instead of beside it. A phone on its side has room
// beside but none under.
export const stacked = () =>
  innerWidth < 560 || (innerWidth <= 960 && innerHeight > 560)
export const nearest = (year: number) =>
  year === MODERN
    ? MODERN
    : stops.reduce((a, b) =>
        b !== MODERN && Math.abs(b - year) < Math.abs(a - year) ? b : a,
      )
// The map that an address asks for. A year without a survey of its own opens the
// closest one. Without a year it is the page before the map.
export const wantedBy = ({ scene, parts }: ReturnType<typeof read>) => {
  const asked = Number(parts[0] || NaN)
  return scene !== 'world'
    ? undefined
    : (yearOf(parts[0]) ??
        (Number.isFinite(asked) ? nearest(asked) : undefined))
}
const first = wantedBy(read()),
  begin = first ?? stops[0]
let state: State = {
  year: begin,
  paint: begin,
  loading: true,
  ready: false,
  placed: false,
  seen: false,
  sheet: false,
  broken: false,
  close: false,
  flat: false,
  // Known from the start, or the year would stand in the corner for a moment.
  opening: read().scene === 'world' && first === undefined,
  covered: false,
}
// A change of the setting counts at once.
still.addEventListener('change', () => planet?.wake())
const listeners = new Set<() => void>()
function set(change: Partial<State>) {
  state = { ...state, ...change }
  listeners.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export const curtain = (opening: boolean) => {
  if (state.opening !== opening) set({ opening })
}
export const speak = (told?: number) => {
  if (state.told !== told) set({ told })
}
export const useDirector = () => useSyncExternalStore(subscribe, () => state)
export const current = () => state
export let planet: Globe | undefined
export let overlay: Overlay | undefined
export type Pick = { place?: Place; pin?: string }
export const label = (p: Place, year: number) =>
  nameOf(p as unknown as Territory, year)

export function mount(
  canvas: HTMLCanvasElement,
  page: HTMLCanvasElement,
  letters: HTMLCanvasElement,
) {
  const options = {
    // Read each time, so a change of the setting counts at once.
    get reduced() {
      return still.matches
    },
    onError: () => set({ broken: true }),
    onLost: () => set({ ready: false, placed: false, seen: false }),
  }
  try {
    planet = new Planet(canvas, page, options, state.year)
  } catch {
    planet = new Sheet(canvas, page, options, state.year)
    set({ sheet: true })
  }
  const globe = planet
  globe.fade(shown)
  overlay = new Overlay(letters, globe as Planet)
  overlay.name = label
  overlay.cover = covers
  // Only the map page shows the colours of its date right away. Every other one
  // starts in the plain hall, until it puts on its own.
  const lent = borrowed || read().scene !== 'world'
  if (!borrowed)
    dress(
      state.year,
      undefined,
      state.opening ? cover : lent ? hall : undefined,
    )
  let late = 0
  const watch = globe.on(() => {
    // This picture is the first one after a page has said where it stands.
    if (state.ready && told && !state.placed) {
      set({ placed: true })
      late = window.setTimeout(
        () => set({ seen: state.placed }),
        still.matches ? 0 : FADE,
      )
    }
    if (globe.ready && !state.ready) {
      set({ ready: true, broken: false })
      globe.fade(
        Number(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--veil',
          ) || 1,
        ),
      )
    }
    const close = globe.view.zoom > 1.12,
      flat = globe.view.flat > 0.25
    if (close !== state.close || flat !== state.flat) set({ close, flat })
  })
  void (state.opening ? gather() : go(state.year))
  borrowed ||= lent
  return () => {
    watch()
    clearTimeout(late)
    overlay?.destroy()
    planet?.destroy()
    planet = overlay = undefined
  }
}
const colours = [
  'ground',
  'deep',
  'ink',
  'soft',
  'plate',
  'pen',
  'dim',
  'accent',
  'on',
  'land',
  'line',
  'sea',
] as const
// The colours of an age, as custom properties. The letters are the same in all of
// them.
export function wear(year: number, a = roomOf(year)) {
  return Object.fromEntries(
    colours.map((k) => ['--' + k, a[k]]),
  ) as React.CSSProperties
}
// Put the whole page in them.
function dress(year: number, ground?: string, a: Age = roomOf(year)) {
  const root = document.documentElement
  root.dataset.age = a.id
  for (const [k, v] of Object.entries(wear(year, a)))
    root.style.setProperty(k, String(v))
  document
    .querySelector('meta[name=theme-color]')
    ?.setAttribute('content', ground ?? a.ground)
}
// Pages that cover the planet only borrow the colours of an age. The map below
// them stays as it was, so there is nothing to load and nothing to fail.
let borrowed = false,
  // What the map was last painted in.
  coat: Age | undefined
// `hall` is for pages about no age in particular.
export function suit(year: number | 'hall', ground?: string) {
  borrowed = true
  if (year === 'hall') dress(state.year, ground, hall)
  else dress(year, ground)
}
// Whether the page and the map both wear the age of this year.
export const worn = (year: number) => !borrowed && coat === roomOf(year)
let ticket = 0
export async function go(
  year: number,
  origin?: { x: number; y: number },
  paint = year,
) {
  const mine = ++ticket
  borrowed = fanned = false
  set({ year, paint, loading: true, failed: undefined })
  const g = await geometry(year).catch(() => undefined)
  if (mine !== ticket) return false
  coat = roomOf(paint)
  // The page says this date from now on, so another date's borders have to go
  // even when the right ones did not come.
  planet?.show(g ?? blank(year), origin, paint)
  if (!borrowed) dress(paint)
  if (!g) {
    set({ loading: false, failed: year })
    return false
  }
  set({ geometry: g, loading: false })
  // Have the neighbours ready, so scrubbing and playback never wait.
  const i = stops.indexOf(year)
  for (const n of [i + 1, i - 1])
    if (stops[n] !== undefined) void geometry(stops[n]).catch(() => {})
  return true
}
// Every age on one planet, each on its own slice. The surveys come one by one,
// the small ones first, and the globe paints them as they come.
let fanned = false
export const gathered = () => fanned
// The colours of the front page. The page before it may have left its own.
export const bare = () => dress(state.year, undefined, cover)
export async function gather(origin?: { x: number; y: number }) {
  const mine = ++ticket
  // No map is on show, so every address asks for its own again.
  borrowed = fanned = true
  set({ loading: true, failed: undefined })
  planet?.fan(blank(state.year), cover, slices, origin)
  bare()
  let failed: number | undefined
  for (const { year } of slices) {
    const g = await geometry(year).catch(() => undefined)
    if (mine !== ticket) return
    if (g) planet?.unfold(g)
    else failed = year
  }
  set({ loading: false, failed })
}
// Two surveys on one planet, met at a divider.
export async function face(a: number, b: number) {
  const mine = ++ticket
  borrowed = fanned = false
  set({ year: b, paint: b, loading: true, failed: undefined })
  const [A, B] = await Promise.all(
    [a, b].map((y) => geometry(y).catch(() => undefined)),
  )
  if (mine !== ticket) return false
  coat = roomOf(b)
  planet?.compare(A ?? blank(a), B ?? blank(b))
  if (!borrowed) dress(b)
  set({
    loading: false,
    failed: A ? (B ? undefined : b) : a,
    ...(B && { geometry: B }),
  })
  return !!(A && B)
}
// The way to the map as it was left, or at the date this page shows. The games
// keep theirs to themselves, so it begins at the first one there.
export const mapped = () =>
  lastMap ?? at(read().scene === 'play' ? stops[0] : state.year)
// The survey to show for a moment in history, today's units included.
export const mapOf = (year: number) => {
  const y = nearest(year)
  return year !== MODERN && year - y > 2022 - year ? MODERN : y
}
// Show or hide the planet and its lettering. The page keeps its colours.
let shown = 1
export function veil(amount: number) {
  shown = 1 - amount
  document.documentElement.style.setProperty('--veil', String(shown))
  planet?.fade(shown)
  if (state.covered !== !shown) set({ covered: !shown })
}
// What every page that covers the planet does when it opens. All pages begin
// with a clear planet, so the cover stays until the next one is there.
export function useCover(
  title: string,
  year?: number | 'hall',
  ground?: string,
) {
  // It wears its own colours from the first moment.
  useLayoutEffect(() => veil(1), [])
  useLayoutEffect(() => {
    if (year !== undefined) suit(year, ground)
  }, [year, ground])
  useEffect(() => {
    // The page before it has cleared up by now, and lifted the cover.
    clear()
    veil(1)
  }, [])
  useEffect(() => {
    document.title = title + ' · Earth Through Time'
  }, [title])
}
let base: Partial<View> = {},
  told = false
// It takes this long to come into sight, as in app.css.
const FADE = 500
// Nobody has seen the planet yet, so it begins where it should be.
const pace = (time?: number) => (state.placed ? time : 0)
// Where a scene rests the planet. Says whether it got there.
export function pose(view: Partial<View>, time?: number) {
  base = view
  told = true
  return planet?.fly(view, pace(time)) ?? Promise.resolve(false)
}
// The same view at another place on the page, because a panel opened or closed.
export function shift(to: Partial<View>, time?: number) {
  base = { ...base, ...to }
  void planet?.fly(to, pace(time))
}
// And because the window changed, which nothing should lag behind.
export function seat(to: Partial<View>) {
  base = { ...base, ...to }
  planet?.seat(to)
}
export const rest = () => base
// The address bar of a phone came or went. What scrolls stays where it was, and
// so does the planet. Pages that follow the window seat it again after this.
let wide = innerWidth,
  high = innerHeight
addEventListener('resize', () => {
  const w = innerWidth,
    h = innerHeight,
    v = { ...planet?.view, ...base }
  if (w === wide && h !== high && v.y !== undefined && v.fit !== undefined)
    seat({
      y: ((0.5 + v.y) * high) / h - 0.5,
      fit: (v.fit * Math.min(w, high)) / Math.min(w, h),
    })
  wide = w
  high = h
})
export function clear() {
  speak()
  overlay?.set({ ...empty })
  planet?.paint()
  planet?.select()
  planet?.hover()
  planet?.rotate(0)
  planet?.divide(-1)
  veil(0)
}
// Frame a territory inside a share of the stage.
export function frame(
  p: Place,
  extra: Partial<View> = {},
  cap = 7,
): Partial<View> {
  const [w, s, e, n] = p.bounds,
    wide = e - w > 180,
    span = Math.max(
      4,
      Math.max(
        (wide ? 90 : e - w) * Math.cos((p.center[1] * Math.PI) / 180),
        n - s,
      ),
    ),
    lon = wide ? p.center[0] : (w + e) / 2,
    zoom = Math.min(cap, Math.max(1, 62 / span))
  return {
    lon,
    lat: Math.max(-70, Math.min(70, (s + n) / 2)),
    zoom,
    tilt: lean(zoom),
    ...extra,
  }
}
export const lean = (zoom: number) =>
  Math.max(0, Math.min(34, (Math.log2(zoom) - 0.7) * 17))
