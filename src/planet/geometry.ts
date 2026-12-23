import type { Geometry, Place } from './geometry.worker'
import { parts } from './spots'
export type { Geometry, Place }
let worker: Worker | undefined,
  busy = false
const cache = new Map<number, Promise<Geometry>>(),
  // In the order they were asked for. The last one is the one being looked at.
  waiting = new Map<
    number,
    { resolve: (g: Geometry) => void; reject: (e: Error) => void }
  >()
// Someone dragging along the timeline passes dozens of dates. The newest goes
// first, and the ones left far behind are dropped.
function next() {
  if (busy) return
  const queue = [...waiting.keys()]
  for (const year of queue.slice(0, -6)) {
    waiting.get(year)!.reject(Error('Passed by'))
    waiting.delete(year)
    cache.delete(year)
  }
  const year = queue.at(-1)
  if (year === undefined) return
  busy = true
  ;(worker ??= start()).postMessage(year)
}
function start() {
  const w = new Worker(new URL('./geometry.worker.ts', import.meta.url), {
    type: 'module',
  })
  w.onmessage = ({ data }) => {
    const job = waiting.get(data.year)
    waiting.delete(data.year)
    if (data.failed) {
      cache.delete(data.year)
      job?.reject(Error('Map unavailable'))
    } else job?.resolve(data)
    busy = false
    next()
  }
  w.onerror = () => {
    for (const [year, job] of waiting) {
      cache.delete(year)
      job.reject(Error('Map unavailable'))
    }
    waiting.clear()
    busy = false
    worker = undefined
  }
  return w
}
export function geometry(year: number) {
  const hit = cache.get(year)
  if (hit) {
    cache.delete(year)
    cache.set(year, hit)
    const job = waiting.get(year)
    if (job) {
      waiting.delete(year)
      waiting.set(year, job)
    }
    return hit
  }
  const job = new Promise<Geometry>((resolve, reject) => {
    waiting.set(year, { resolve, reject })
  })
  job.catch(() => {})
  cache.set(year, job)
  if (cache.size > 14)
    cache.delete([...cache.keys()].find((y) => !waiting.has(y))!)
  // Wait for the requests made in the same breath, then take the newest.
  queueMicrotask(next)
  return job
}
// Stands in for a map that did not load: the land is there and no border is
// claimed for that date.
export const blank = (year: number): Geometry => ({
  year,
  snapshot: {
    id: '',
    date: '',
    source: '',
    version: '',
    license: '',
    scope: '',
  },
  places: [],
  points: new Float32Array(),
  vertices: new Float32Array(),
  owners: new Uint16Array(),
  indices: new Uint32Array(),
  edges: new Float32Array(),
})
export function inside(g: Geometry, p: Place, lon: number, lat: number) {
  const [w, s, e, n] = p.bounds
  if (lon < w || lon > e || lat < s || lat > n) return false
  const v = g.points
  return parts(g, p).some(({ rings: offsets, box }) => {
    if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3])
      return false
    let odd = false
    for (let r = 0; r + 1 < offsets.length; r++)
      for (let i = offsets[r] + 1; i < offsets[r + 1]; i++) {
        const ax = v[i * 2 - 2],
          ay = v[i * 2 - 1],
          bx = v[i * 2],
          by = v[i * 2 + 1]
        if (
          ay > lat !== by > lat &&
          lon < ax + ((lat - ay) / (by - ay)) * (bx - ax)
        )
          odd = !odd
      }
    return odd
  })
}
export function hit(g: Geometry, lon: number, lat: number) {
  let found: Place | undefined
  for (const p of g.places)
    if ((!found || p.area < found.area) && inside(g, p, lon, lat)) found = p
  return found
}
