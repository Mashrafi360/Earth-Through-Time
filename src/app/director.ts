import { useSyncExternalStore } from 'react'
import { Planet } from '../planet/engine'
import { Sheet, type Globe } from '../planet/flat'
import { Overlay, empty } from '../planet/overlay'
import { covers } from './covers'
import type { Geometry, Place } from '../planet/geometry'
import { geometry } from '../planet/geometry'
import type { View } from '../planet/camera'
import { ageOf } from '../time/ages'
import { nameOf } from '../data/names'
import type { Territory } from '../data/political'
import { read, stops, yearOf } from './route'
import { MODERN } from '../dates'
import { scenes } from '../world/scenes'

// One planet serves every page. Scenes direct it from here.
export type State = {
  year: number
  geometry?: Geometry
  loading: boolean
  failed?: number
  ready: boolean
  sheet: boolean
  broken: boolean
  // The ground fills the frame, so controls need solid paper behind them.
  close: boolean
  flat: boolean
  // The page before the map, where the Earth is seen from close by.
  opening: boolean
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
const opening = () => yearOf(read().parts[0]) ?? scenes[0].year
let state: State = {
  year: opening(),
  loading: true,
  ready: false,
  sheet: false,
  broken: false,
  close: false,
  flat: false,
  opening: false,
}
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
    onLost: () => set({ ready: false }),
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
  dress(state.year)
  const watch = globe.on(() => {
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
  void go(state.year)
  return () => {
    watch()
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
// The colours and letterforms of an age, as custom properties.
export function wear(year: number) {
  const a = ageOf(year),
    [wght, flar, volm] = a.type
  return {
    ...Object.fromEntries(colours.map((k) => ['--' + k, a[k]])),
    '--wght': wght,
    '--flar': flar,
    '--volm': volm,
  } as React.CSSProperties
}
// Put the whole page in them.
export function dress(year: number) {
  const a = ageOf(year),
    root = document.documentElement
  root.dataset.age = a.id
  for (const [k, v] of Object.entries(wear(year)))
    root.style.setProperty(k, String(v))
  document
    .querySelector('meta[name=theme-color]')
    ?.setAttribute('content', a.ground)
}
let ticket = 0
export async function go(
  year: number,
  origin?: { x: number; y: number },
  paint = year,
) {
  const mine = ++ticket
  set({ year, loading: true, failed: undefined })
  try {
    const g = await geometry(year)
    if (mine !== ticket) return false
    if (planet) await planet.show(year, origin, paint)
    if (mine !== ticket) return false
    dress(paint)
    set({ geometry: g, loading: false })
    // Have the neighbours ready, so scrubbing and playback never wait.
    const i = stops.indexOf(year)
    for (const n of [i + 1, i - 1])
      if (stops[n] !== undefined) void geometry(stops[n]).catch(() => {})
    return true
  } catch {
    if (mine === ticket) set({ loading: false, failed: year })
    return false
  }
}
// Two surveys on one planet, met at a divider.
export async function face(a: number, b: number) {
  const mine = ++ticket
  set({ year: b, loading: true, failed: undefined })
  try {
    const g = await geometry(b)
    if (mine !== ticket) return false
    if (planet) await planet.compare(a, b)
    if (mine !== ticket) return false
    dress(b)
    set({ geometry: g, loading: false })
    return true
  } catch {
    if (mine === ticket) set({ loading: false, failed: b })
    return false
  }
}
export const nearest = (year: number) =>
  year === MODERN
    ? MODERN
    : stops.reduce((a, b) =>
        b !== MODERN && Math.abs(b - year) < Math.abs(a - year) ? b : a,
      )

// The survey to show for a moment in history, today's units included.
export const mapOf = (year: number) => {
  const y = nearest(year)
  return year !== MODERN && year - y > 2022 - year ? MODERN : y
}
// Show or hide the planet and its lettering. The page keeps its colours.
let shown = 1
export function veil(amount: number) {
  shown = 1 - amount
  document.documentElement.style.setProperty('--veil', String(1 - amount))
  planet?.fade(1 - amount)
}
let base: Partial<View> = {}
// Where a scene rests the planet. Pages call this once when they open.
export function pose(view: Partial<View>, time?: number) {
  base = view
  return planet?.fly(view, time) ?? Promise.resolve()
}
export const rest = () => base
export function clear() {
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
