// Where on an area its name can go. The usual line runs through the middle of
// the area. Closer in, that line may be out of sight, so other lines are tried.
import type { Frame } from './engine'
import type { Geometry, Place } from './geometry'

export type Room = [number, number, number, number]
export type Point = { x: number; y: number }
export type Way = { long: number; at: (d: number) => Point }
export type Part = {
  rings: number[]
  // West, south, east, north.
  box: [number, number, number, number]
  rows: Map<number, [number, number][]>
}
export const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const within = (r: Room, { x, y }: Point) =>
  x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]

// Each piece of land an area is made of, the largest first.
const known = new WeakMap<Geometry, Map<Place, Part[]>>()
export function parts(g: Geometry, p: Place): Part[] {
  let all = known.get(g)
  if (!all) known.set(g, (all = new Map()))
  let list = all.get(p)
  if (!list) {
    list = p.rings.map((rings) => {
      const box: Part['box'] = [180, 90, -180, -90]
      for (let i = rings[0]; i < rings[1]; i++) {
        const x = g.points[i * 2],
          y = g.points[i * 2 + 1]
        if (x < box[0]) box[0] = x
        if (y < box[1]) box[1] = y
        if (x > box[2]) box[2] = x
        if (y > box[3]) box[3] = y
      }
      return { rings, box, rows: new Map() }
    })
    const size = ({ box: [w, s, e, n] }: Part) => (e - w) * (n - s)
    list.sort((a, b) => size(b) - size(a))
    all.set(p, list)
  }
  return list
}
// Stretches of land along one line of latitude.
export function cuts(g: Geometry, part: Part, lat: number, keep = true) {
  let row = part.rows.get(lat)
  if (row) return row
  const v = g.points,
    at: number[] = []
  for (let r = 0; r + 1 < part.rings.length; r++)
    for (let i = part.rings[r] + 1; i < part.rings[r + 1]; i++) {
      const ay = v[i * 2 - 1],
        by = v[i * 2 + 1]
      if (ay > lat !== by > lat)
        at.push(
          v[i * 2 - 2] + ((lat - ay) / (by - ay)) * (v[i * 2] - v[i * 2 - 2]),
        )
    }
  at.sort((a, b) => a - b)
  row = []
  for (let i = 0; i + 1 < at.length; i += 2) row.push([at[i], at[i + 1]])
  if (part.rows.size > 400) part.rows.clear()
  if (keep) part.rows.set(lat, row)
  return row
}
// The stretch of a line where a name can be read. It leaves out ground that is
// off the page or under a panel, that turns away at the edge of the globe, or
// that runs too steeply near a pole.
export function way(
  f: Frame,
  [w, e]: [number, number],
  lat: number,
  room: Room,
  again = false,
): Way | undefined {
  const n = again ? 24 : Math.min(60, Math.max(4, Math.ceil((e - w) / 3))),
    step = (e - w) / n,
    spots = Array.from({ length: n + 1 }, (_, i) =>
      f.project(w + step * i, lat),
    ),
    gap = (i: number) => apart(spots[i], spots[i + 1]),
    // Anything above 1 reads well.
    clear = spots.map((s, i) => {
      const a = Math.max(0, i - 1),
        b = Math.min(n, i + 1)
      if (!s.front) return 0
      // The flat map is cut at its edges.
      if (f.view.flat > 0.5)
        for (let k = a; k < b; k++)
          if (gap(k) > f.stage.w * 0.4 * f.view.zoom) return 0
      const x = spots[b].x - spots[a].x,
        y = spots[b].y - spots[a].y
      return Math.min(s.face / 0.34, x / (Math.hypot(x, y) || 1) / 0.3)
    }),
    good = (i: number) => clear[i] >= 1 && within(room, spots[i])
  let best: [number, number] | undefined,
    long = -1
  for (let i = 0; i <= n; i++) {
    if (!good(i)) continue
    const from = i
    let sum = 0
    while (i < n && good(i + 1)) sum += gap(i++)
    if (sum > long) {
      long = sum
      best = [from, i]
    }
  }
  if (!best) {
    // A close view can fall between two points.
    if (again) return
    const i = spots.findIndex(
      (s, i) =>
        i < n &&
        clear[i] >= 1 &&
        clear[i + 1] >= 1 &&
        s.x < room[2] &&
        spots[i + 1].x > room[0] &&
        Math.max(s.y, spots[i + 1].y) > room[1] &&
        Math.min(s.y, spots[i + 1].y) < room[3],
    )
    return i < 0
      ? undefined
      : way(f, [w + step * i, w + step * (i + 1)], lat, room, true)
  }
  const [from, to] = best
  // Look again more closely where the page cuts a long line short.
  if (
    !again &&
    ((from > 0 && !within(room, spots[from - 1]) && gap(from - 1) > 12) ||
      (to < n && !within(room, spots[to + 1]) && gap(to) > 12))
  )
    return way(
      f,
      [w + step * Math.max(0, from - 1), w + step * Math.min(n, to + 1)],
      lat,
      room,
      true,
    )
  const line: Point[] = spots.slice(from, to + 1),
    // Reach part of the way to the next point, so names glide as it turns.
    reach = (i: number, k: number) => {
      const a = spots[i],
        b = spots[k]
      let t = clear[k] < 1 ? (clear[i] - 1) / (clear[i] - clear[k]) : 1
      const stop = (p: number, q: number, lo: number, hi: number) => {
        if (q < lo) t = Math.min(t, (lo - p) / (q - p))
        if (q > hi) t = Math.min(t, (hi - p) / (q - p))
      }
      stop(a.x, b.x, room[0], room[2])
      stop(a.y, b.y, room[1], room[3])
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    }
  if (from > 0 && spots[from - 1].front) line.unshift(reach(from, from - 1))
  if (to < n && spots[to + 1].front) line.push(reach(to, to + 1))
  if (line.length < 2) return
  const sums = [0]
  for (let i = 1; i < line.length; i++)
    sums.push(sums[i - 1] + apart(line[i], line[i - 1]))
  return {
    long: sums.at(-1)!,
    at: (d) => {
      let i = 1
      while (i < line.length - 1 && sums[i] < d) i++
      const a = line[i - 1],
        b = line[i],
        t = (d - sums[i - 1]) / (sums[i] - sums[i - 1] || 1)
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    },
  }
}
