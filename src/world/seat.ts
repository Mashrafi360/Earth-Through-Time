import { phone } from '../app/director'
import { clamp, type View } from '../planet/camera'

// Where the planet stands on the page, in pixels.
export type Rest = { x: number; y: number; r: number }
// The words and the object of the map stand above the globe instead of beside it. The media
// queries in app.css draw the same line.
export const tall = () => phone() || innerWidth / innerHeight < 0.95
// The heights of the header and the timeline are set in app.css.
const bar = (name: string) =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  ) || 0
const seat = ({ x, y, r }: Rest): Partial<View> => ({
  x: x / innerWidth - 0.5,
  y: y / innerHeight - 0.5,
  fit: r / (0.41 * Math.min(innerWidth, innerHeight)),
})
const panel = () => Math.min(440, Math.max(330, innerWidth * 0.34))
const gap = () => clamp(innerWidth * 0.028, 16, 40)

// The largest globe that leaves the corners to the year, the headline and the
// object. A globe curves away from the corners, so it may reach in between them.
export function rest(open = false): Rest {
  const w = innerWidth,
    h = innerHeight,
    head = bar('--top'),
    foot = h - bar('--river')
  if (phone() && open) {
    const r = Math.max(60, Math.min((h * 0.38 - 56) / 2, w * 0.56))
    return { x: w / 2, y: 56 + (h * 0.38 - 56) / 2, r }
  }
  const free = open ? w - panel() : w
  if (tall() || open) {
    const top = tall()
        ? head + (phone() ? clamp(h * 0.19, 140, 170) : 210)
        : head,
      low = foot - 12,
      r = Math.max(
        60,
        Math.min((low - top) / 2, phone() ? w * 0.54 : free / 2 - 20),
      )
    return { x: free / 2, y: tall() ? top + r : (top + low) / 2, r }
  }
  const top = head - 4,
    low = foot - 10,
    y = (top + low) / 2,
    year = Math.min(w * 0.092, h * 0.17) * 0.72,
    // The corners of the words and of the object that point at the globe.
    left = [gap() + 262, head + 16 + year + 142],
    right = [w - gap() - 150, head + 200]
  for (let r = (low - top) / 2; ; r -= 4) {
    const reach = (at: number) =>
        Math.sqrt(Math.max(0, (r + 14) ** 2 - Math.max(0, y - at) ** 2)),
      a = left[0] + reach(left[1]),
      b = right[0] - reach(right[1])
    if (a <= b || r < 64) return { x: clamp(w / 2, a, Math.max(a, b)), y, r }
  }
}
export const home = (open = false) => seat(rest(open))

// The opening stands close by, so the Earth fills the page below its horizon.
// The same shares are set for the year in world.css.
const edge = () => (tall() ? 0.43 : 0.475)
// Width over height of the flat map.
const SHAPE = 2.056
// The circle whose top is the horizon. Whoever crosses it rides on this.
export function brim(sheet = false): Rest {
  const w = innerWidth,
    h = innerHeight,
    r = Math.max(Math.min(1.02 * h, 1.1 * w), 0.6 * w)
  // Without WebGL there is a flat map, and its upper edge is straight.
  return sheet
    ? { x: w / 2, y: h * (edge() - 0.03) + 40 * w, r: 40 * w }
    : { x: w / 2, y: h * edge() + r, r }
}
export function horizon(at: { lon: number; lat: number }, sheet = false): View {
  const w = innerWidth,
    h = innerHeight
  if (sheet) {
    const up = tall(),
      wide = Math.max(up ? 2 * w : 1.04 * w, h)
    return {
      x: 0,
      y: edge() - 0.03 + wide / SHAPE / 2 / h - 0.5,
      fit: wide / Math.min(w * 0.94, h * 0.8 * SHAPE),
      lon: up ? clamp(at.lon, -88, 88) : 0,
      lat: 0,
      zoom: 1,
      tilt: 0,
      flat: 1,
    }
  }
  return {
    ...seat(brim()),
    lon: at.lon,
    // The place lies between the horizon and the words, and never so far south
    // that Antarctica fills the page.
    lat: Math.max(at.lat - 56, -46),
    zoom: 1,
    tilt: 0,
    flat: 0,
  } as View
}
// The unrolled map keeps clear of the words above it and of the timeline.
export function unrolled(): Partial<View> {
  const w = innerWidth,
    h = innerHeight,
    top = bar('--top') + (tall() ? (phone() ? 150 : 200) : h < 560 ? 0 : 92),
    foot = h - bar('--river') - 8,
    natural = Math.min((w * 0.94) / SHAPE, h * 0.8)
  return {
    x: 0,
    y: (top + foot) / 2 / h - 0.5,
    fit: Math.min(1, (foot - top) / natural),
  }
}
