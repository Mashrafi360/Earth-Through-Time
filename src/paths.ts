import type { Snapshot, Territory } from './data/political'
const paths = new WeakMap<Territory, Path2D>()
export function outline(r: Territory) {
  let path = paths.get(r)
  if (!path) {
    path = new Path2D()
    for (const poly of r.polygons)
      for (const ring of poly) {
        path.moveTo(...ring[0])
        for (let i = 1; i < ring.length; i++) path.lineTo(...ring[i])
        path.closePath()
      }
    paths.set(r, path)
  }
  return path
}
let picking: CanvasRenderingContext2D | null
export function pick(snapshot: Snapshot, lon: number, lat: number) {
  const ctx = (picking ??= document.createElement('canvas').getContext('2d'))
  return snapshot.rows.filter((r) => {
    const [x, y, X, Y] = r.bounds
    return (
      lon >= x &&
      lon <= X &&
      lat >= y &&
      lat <= Y &&
      ctx?.isPointInPath(outline(r), lon, lat, 'evenodd')
    )
  })
}
