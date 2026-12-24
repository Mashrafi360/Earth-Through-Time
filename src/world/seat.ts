import { phone } from '../app/director'
import { low } from '../app/size'
import { clamp, type View } from '../planet/camera'

// All of the world is on a flat map, so a place needs a closer look than on the
// globe to be as large.
export const CLOSER = 1.8

// Where the planet stands on the page, in pixels.
export type Rest = { x: number; y: number; r: number }
// And whether there is room for the object beside it.
type Room = Rest & { aside: boolean }
// The words and the object of the map stand above the globe instead of beside it. The media
// queries in app.css draw the same line.
export const tall = () => phone() || innerWidth / innerHeight < 0.95
// Whether a flat map leaves a row above it for the year, the headline and the
// object. In lower and narrower windows they stand beside it. world.css draws the
// same line.
export const row = () => !tall() && innerWidth > 720 && innerHeight >= 480
// Whether a sentence or two fit beside the globe.
export const roomy = () => !tall() && innerWidth >= 1000 && innerHeight >= 640
// A place on a page that scrolls. It is given in shares of the window with the
// address bar in it, because the words are laid out for that one.
export const settle = <V extends Partial<View>>(v: V): V => {
  const w = innerWidth,
    h = innerHeight
  return {
    ...v,
    y: ((0.5 + (v.y ?? 0)) * low()) / h - 0.5,
    fit: ((v.fit ?? 1) * Math.min(w, low())) / Math.min(w, h),
  }
}
// The heights of the header and the timeline are set in app.css.
export const bar = (name: string) =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  ) || 0
const seat = ({ x, y, r }: Rest) => ({
  x: x / innerWidth - 0.5,
  y: y / innerHeight - 0.5,
  fit: r / (0.41 * Math.min(innerWidth, innerHeight)),
  flat: 0,
})
const panel = () => Math.min(440, Math.max(330, innerWidth * 0.34))
const gap = () => clamp(innerWidth * 0.028, 16, 40)

// The largest globe at a height that leaves free what stands above it on the
// left. It curves away from that corner, so it may reach in below.
function clear(
  y: number,
  most: number,
  [side, down]: [number, number],
  to: number,
): Rest {
  for (let r = most; ; r -= 2) {
    const a = side + Math.sqrt(Math.max(0, r * r - Math.max(0, y - down) ** 2)),
      b = to - r
    if (a <= b || r < 62)
      return { x: Math.max(a, Math.min(to / 2, b)), y, r: Math.max(60, r) }
  }
}
// What an open panel leaves to the planet. The year is small then, and gone
// where the timeline has room for nothing but the date. world.css sets the same
// sizes.
function beside() {
  const w = innerWidth,
    h = innerHeight,
    head = bar('--top'),
    under = phone(),
    year = under
      ? clamp(w * 0.154, 48, 132) / 2
      : w <= 720
        ? 0
        : Math.min(w * 0.092, h * 0.17) * 0.62
  return {
    head: under ? 56 : head,
    foot: under ? h * 0.38 : h - bar('--river') - 12,
    free: under ? w : w - panel() - 8,
    // The right end and the lower edge of the year.
    corner: (year
      ? under
        ? [gap() + 2.8 * year + 6, head + 20 + 0.75 * year]
        : [gap() + 2.8 * year + 10, head + 26 + 0.75 * year]
      : [0, 0]) as [number, number],
  }
}
// The words and the object above the planet, where they stand there.
const brow = () => (phone() ? clamp(innerHeight * 0.2, 148, 180) : 210)
// What hangs over the planet stays below this line.
export const ceiling = () => bar('--top') + (tall() ? brow() - 10 : 0)
// The largest globe that leaves the corners to the year, the headline and the
// object. A globe curves away from the corners, so it may reach in between them.
export function rest(open = false): Room {
  const w = innerWidth,
    h = innerHeight,
    head = bar('--top'),
    foot = h - bar('--river'),
    free = open ? w - panel() : w
  if (phone() && open) {
    const { head, foot, corner } = beside(),
      r = (foot - head) / 2
    return {
      ...clear(head + r, Math.min(r, w * 0.47), corner, w),
      aside: false,
    }
  }
  if (tall()) {
    const top = head + brow(),
      r = Math.max(
        60,
        Math.min((foot - 12 - top) / 2, phone() ? w * 0.54 : free / 2 - 20),
      )
    return { x: free / 2, y: top + r, r, aside: !open }
  }
  if (open) {
    const { head, foot, free, corner } = beside()
    return {
      ...clear(
        (head + foot) / 2,
        Math.min((foot - head) / 2, free / 2 - 16),
        corner,
        free,
      ),
      aside: false,
    }
  }
  const top = head - 4,
    low = foot - 10,
    y = (top + low) / 2,
    year = Math.min(w * 0.092, h * 0.17) * 0.72,
    // The corners of the words and of the object that point at the globe.
    left = [gap() + (h <= 560 ? 220 : 262), head + 16 + year + 142],
    right = [w - gap() - 150, head + 200],
    fill = (aside: boolean): Room => {
      for (let r = (low - top) / 2; ; r -= 2) {
        const reach = (at: number) =>
            Math.sqrt(Math.max(0, (r + 14) ** 2 - Math.max(0, y - at) ** 2)),
          a = left[0] + reach(left[1]),
          b = aside ? right[0] - reach(right[1]) : w - gap() - r
        if (a <= b || r < 62)
          return { x: clamp(w / 2, a, Math.max(a, b)), y, r, aside }
      }
    },
    both = fill(true)
  // The object gives way before the globe gets small.
  return both.r < 90 ? fill(false) : both
}
export const home = (open = false) => seat(rest(open))

// Width over height of the flat map.
const SHAPE = 2.056
// The name on the front page: the size of its letters and where they begin.
// Upright pages set it in three lines and wide ones in one.
export function poster() {
  const w = innerWidth,
    h = innerHeight,
    three = tall(),
    size = three
      ? Math.min(w * 0.19, h * 0.102)
      : Math.min(w * 0.08, h * 0.185),
    top = bar('--top') + (three ? 6 : 0)
  return { size, top, foot: top + size * (three ? 0.86 * 3 : 1) }
}
// The Earth on the front page. It floats whole in the night, between the name and
// the words, with room for its ring.
export function earth(): Rest {
  const w = innerWidth,
    h = innerHeight,
    { size, foot } = poster(),
    top = foot + size * 0.2,
    room = h - top - (tall() ? 138 : 22),
    r = Math.min(
      room / 2,
      w * (tall() ? 0.395 : 0.3),
      // The line on the left keeps clear of it.
      tall() ? w : w / 2 - gap() - (w < 1200 || h <= 560 ? 162 : 222),
    )
  return { x: w / 2, y: top + room / 2, r }
}
// The ring that the years go round on. It lies over the equator, so it has the same
// tilt as the globe.
const LAT = 36
export type Orbit = { x: number; y: number; a: number; b: number }
export function orbit(): Orbit {
  const { x, y, r } = earth(),
    a = Math.min(r * 1.42, innerWidth / 2 - 8)
  return { x, y, a, b: a * Math.sin((LAT * Math.PI) / 180) }
}
export function front(sheet = false): View {
  const w = innerWidth,
    h = innerHeight,
    { foot } = poster()
  if (sheet) {
    // Wide pages end before the map does. Upright ones have it between the words.
    const top = foot + 8,
      wide = Math.min(w * 1.04, (h - top) * 1.3 * SHAPE),
      high = wide / SHAPE,
      down = tall() ? Math.max(0, (h - 150 - top - high) / 2) : 0
    return {
      x: 0,
      y: (top + down + high / 2) / h - 0.5,
      fit: wide / Math.min(w * 0.94, h * 0.8 * SHAPE),
      lon: 0,
      lat: 0,
      zoom: 1,
      tilt: 0,
      flat: 1,
    }
  }
  return {
    ...seat(earth()),
    // Four slices stand side by side: 117, 450, 800 and 1450.
    lon: 36,
    lat: LAT,
    zoom: 1,
    tilt: 0,
  }
}
// The unrolled map keeps clear of the words and of the timeline. Says in pixels
// where it stands, and whether there is room for the object on its right.
export function sheet(open = false) {
  const w = innerWidth,
    h = innerHeight
  if (open) {
    const { head, foot, free, corner } = beside(),
      top = Math.max(head, corner[1]) + 4,
      low = foot - 8
    return {
      x: free / 2 + 2,
      y: (top + low) / 2,
      wide: Math.min(free - 12, (low - top) * SHAPE),
      aside: false,
    }
  }
  const top = bar('--top') + (tall() ? (phone() ? 158 : 208) : row() ? 104 : 6),
    foot = h - bar('--river') - (row() ? 0 : 8),
    narrow = !tall() && !row(),
    left = narrow ? gap() + 182 : w * 0.03,
    tallest = Math.min(foot - top, h * 0.8),
    // The object needs 140 px, and gives way before the map gets small.
    aside = !narrow || w - gap() - 140 - left > tallest * SHAPE * 0.8,
    right = narrow ? w - gap() - (aside ? 140 : 0) : w * 0.97,
    wide = Math.min(right - left, tallest * SHAPE)
  return {
    x: clamp(w / 2, left + wide / 2, right - wide / 2),
    y: (top + foot) / 2,
    wide,
    aside,
  }
}
export function unrolled(open = false) {
  const w = innerWidth,
    h = innerHeight,
    { x, y, wide } = sheet(open)
  return {
    x: x / w - 0.5,
    y: y / h - 0.5,
    fit: wide / Math.min(w * 0.94, h * 0.8 * SHAPE),
    flat: 1,
  }
}
