import { phone } from '../app/director'
import { clamp, projector, type View } from '../planet/camera'

// Where the planet stands on the page, in pixels.
export type Rest = { x: number; y: number; r: number }
// The words and the object stand above the globe instead of beside it. The media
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
export const HORIZON = 0.475
// Width over height of the flat map.
const SHAPE = 2.056
export function horizon(
  at: { lon: number; lat: number; side: number },
  // Without WebGL there is a flat map, and its upper edge is the horizon.
  sheet = false,
): View {
  const w = innerWidth,
    h = innerHeight,
    up = tall()
  if (sheet) {
    const wide = Math.max(up ? 2 * w : 1.04 * w, h)
    return {
      x: 0,
      y: HORIZON - 0.03 + wide / SHAPE / 2 / h - 0.5,
      fit: wide / Math.min(w * 0.94, h * 0.8 * SHAPE),
      lon: up ? clamp(at.lon, -88, 88) : 0,
      lat: 0,
      zoom: 1,
      tilt: 0,
      flat: 1,
    }
  }
  const r = Math.max(Math.min(1.02 * h, 1.1 * w), 0.6 * w),
    view = {
      ...seat({ x: w / 2, y: h * HORIZON + r, r }),
      lon: at.lon,
      // The object stands a little before the horizon.
      lat: at.lat - 47,
      zoom: 1,
      tilt: 0,
      flat: 0,
    } as View
  // On wide windows it stands to one side, so the year stays readable.
  if (!up)
    for (let turn = 0; turn < 34; turn += 0.5) {
      view.lon = at.lon - at.side * turn
      const { x } = projector(view, { w, h })(at.lon, at.lat)
      if (Math.abs(x / w - 0.5) > 0.335) break
    }
  return view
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
