// Read, verify and triangulate one map survey away from the main thread.
import earcut from 'earcut'
import { loadMap } from '../useAtlas'
import type { Territory } from '../data/political'

export type Place = Omit<Territory, 'polygons'> & {
  // Rings live in one shared array. Each polygon is a list of ring offsets.
  rings: number[][]
  // Longest uninterrupted run of land along the label's parallel, in degrees.
  run: [number, number]
}
export type Geometry = {
  year: number
  snapshot: {
    id: string
    date: string
    source: string
    version: string
    license: string
    scope: string
  }
  places: Place[]
  points: Float32Array
  vertices: Float32Array
  owners: Uint16Array
  indices: Uint32Array
  edges: Float32Array
}
function run(polygons: Territory['polygons'], [lon, lat]: number[]) {
  let best: [number, number] = [lon - 0.5, lon + 0.5],
    found = 0
  for (const polygon of polygons) {
    const cuts: number[] = []
    for (const ring of polygon)
      for (let i = 1; i < ring.length; i++) {
        const [ax, ay] = ring[i - 1],
          [bx, by] = ring[i]
        if (ay > lat !== by > lat)
          cuts.push(ax + ((lat - ay) / (by - ay)) * (bx - ax))
      }
    cuts.sort((a, b) => a - b)
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const w = cuts[i + 1] - cuts[i]
      if (lon >= cuts[i] && lon <= cuts[i + 1]) return [cuts[i], cuts[i + 1]]
      if (w > found) {
        found = w
        best = [cuts[i], cuts[i + 1]]
      }
    }
  }
  return best
}
async function build(year: number) {
  const snapshot = await loadMap(year, new AbortController().signal)
  const points: number[] = [],
    vertices: number[] = [],
    owners: number[] = [],
    indices: number[] = []
  const places: Place[] = [],
    edges = new Map<string, number[]>()
  const order = snapshot.rows
    .map((_, i) => i)
    .sort((a, b) => snapshot.rows[b].area - snapshot.rows[a].area)
  for (const { polygons, ...row } of snapshot.rows) {
    const rings: number[][] = []
    for (const polygon of polygons) {
      const offsets: number[] = []
      for (const ring of polygon) {
        offsets.push(points.length / 2)
        for (const [x, y] of ring) points.push(x, y)
      }
      offsets.push(points.length / 2)
      rings.push(offsets)
    }
    places.push({
      ...row,
      rings,
      run: run(polygons, row.center) as [number, number],
    })
  }
  // Large areas first, so enclaves and small states stay visible on top.
  for (const i of order) {
    const { polygons, b_def } = snapshot.rows[i],
      weight = b_def === 0 ? 0.42 : 1
    for (const polygon of polygons) {
      const flat: number[] = [],
        holes: number[] = [],
        base = vertices.length / 2
      polygon.forEach((ring, r) => {
        if (r) holes.push(flat.length / 2)
        for (let k = 0; k + 1 < ring.length; k++) {
          const a = ring[k],
            b = ring[k + 1]
          flat.push(a[0], a[1])
          vertices.push(a[0], a[1])
          owners.push(i + 1)
          // The seam at 180° is a cut in the data, not a border.
          if (Math.abs(a[0]) > 179.99 && Math.abs(b[0]) > 179.99) continue
          const p = a[0].toFixed(3) + a[1].toFixed(3),
            q = b[0].toFixed(3) + b[1].toFixed(3),
            key = p < q ? p + q : q + p,
            seen = edges.get(key)
          if (seen) seen[4] = Math.min(seen[4], weight)
          else edges.set(key, [a[0], a[1], b[0], b[1], weight])
        }
      })
      for (const n of earcut(flat, holes)) indices.push(base + n)
    }
  }
  const geometry: Geometry = {
    year,
    snapshot: {
      id: snapshot.id,
      date: snapshot.date,
      source: snapshot.source,
      version: snapshot.version,
      license: snapshot.license,
      scope: snapshot.scope,
    },
    places,
    points: new Float32Array(points),
    vertices: new Float32Array(vertices),
    owners: new Uint16Array(owners),
    indices: new Uint32Array(indices),
    edges: new Float32Array([...edges.values()].flat()),
  }
  return geometry
}
self.onmessage = async ({ data }: MessageEvent<number>) => {
  try {
    const g = await build(data)
    self.postMessage(g, {
      transfer: [
        g.points.buffer,
        g.vertices.buffer,
        g.owners.buffer,
        g.indices.buffer,
        g.edges.buffer,
      ],
    })
  } catch {
    self.postMessage({ year: data, failed: true })
  }
}
