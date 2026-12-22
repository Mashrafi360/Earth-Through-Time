import type { Geometry, Place } from './geometry.worker'
export type { Geometry, Place }
let worker: Worker | undefined
const cache = new Map<number, Promise<Geometry>>(),
  waiting = new Map<
    number,
    { resolve: (g: Geometry) => void; reject: (e: Error) => void }
  >()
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
  }
  w.onerror = () => {
    for (const [year, job] of waiting) {
      cache.delete(year)
      job.reject(Error('Map unavailable'))
    }
    waiting.clear()
    worker = undefined
  }
  return w
}
export function geometry(year: number) {
  const hit = cache.get(year)
  if (hit) {
    cache.delete(year)
    cache.set(year, hit)
    return hit
  }
  const job = new Promise<Geometry>((resolve, reject) => {
    waiting.set(year, { resolve, reject })
    ;(worker ??= start()).postMessage(year)
  })
  job.catch(() => {})
  cache.set(year, job)
  if (cache.size > 14) cache.delete(cache.keys().next().value!)
  return job
}
export function inside(g: Geometry, p: Place, lon: number, lat: number) {
  const [w, s, e, n] = p.bounds
  if (lon < w || lon > e || lat < s || lat > n) return false
  const v = g.points
  return p.rings.some((offsets) => {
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
