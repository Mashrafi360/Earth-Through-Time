// The mapped extents of every date, as the atlas ships them, and two helpers for
// drawing them small. Used by shapes.mjs and grounds.mjs.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { entry } from '../src/data/political.ts'
import { MODERN } from '../src/dates.ts'
const read = (f) => JSON.parse(readFileSync(f)),
  packs = read('src/library/maps.json'),
  units = read('src/library/units.json'),
  index = new Map(units.map(([m, k], i) => [m + '/' + k, 20000 + i])),
  cache = new Map()
// Every polity of one date by its code.
export function rows(year) {
  if (!cache.has(year)) {
    const pack = packs.find((m) =>
        m.id === 'modern' ? year === MODERN : m.id === 'clio-' + year,
      ),
      file = pack
        ? 'public/maps/' + pack.file
        : 'public/history/' + entry(year).file,
      data = JSON.parse(gunzipSync(readFileSync(file))).rows
    cache.set(
      year,
      new Map(
        data.map((r) => [
          pack ? index.get(pack.id + '/' + r.key) : r.gwcode,
          r,
        ]),
      ),
    )
  }
  return cache.get(year)
}
export function thin(ring, tolerance) {
  const keep = new Uint8Array(ring.length)
  keep[0] = keep[ring.length - 1] = 1
  const stack = [[0, ring.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    let far = 0,
      at = 0
    const [ax, ay] = ring[a],
      dx = ring[b][0] - ax,
      dy = ring[b][1] - ay,
      n = Math.hypot(dx, dy)
    for (let i = a + 1; i < b; i++) {
      const d = n
        ? Math.abs((ring[i][0] - ax) * dy - (ring[i][1] - ay) * dx) / n
        : Math.hypot(ring[i][0] - ax, ring[i][1] - ay)
      if (d > far) {
        far = d
        at = i
      }
    }
    if (far > tolerance) {
      keep[at] = 1
      stack.push([a, at], [at, b])
    }
  }
  return ring.filter((_, i) => keep[i])
}
export const area = (ring) =>
  ring.reduce(
    (n, p, i) => n + (i ? ring[i - 1][0] * p[1] - p[0] * ring[i - 1][1] : 0),
    0,
  ) / 2
