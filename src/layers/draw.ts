import { wrap, type Frame } from '../camera'
import { pick } from '../paths'
import type { Layer, Feature } from './data'
export type Hit = (x: number, y: number) => Feature[]
const grids = new WeakMap<Feature[], Map<number, Set<Feature>>>()
function nearby(features: Feature[], f: Frame, w: number, h: number) {
  let grid = grids.get(features)
  if (!grid) {
    grid = new Map()
    for (const item of features) {
      const coords = item.line ?? [item.p]
      const xs = coords.map((p) => p[0]),
        ys = coords.map((p) => p[1])
      for (
        let i = Math.floor(Math.min(...xs) / 10);
        i <= Math.floor(Math.max(...xs) / 10);
        i++
      )
        for (
          let j = Math.floor(Math.min(...ys) / 10);
          j <= Math.floor(Math.max(...ys) / 10);
          j++
        ) {
          const key = i * 100 + j
          if (!grid.has(key)) grid.set(key, new Set())
          grid.get(key)!.add(item)
        }
    }
    grids.set(features, grid)
  }
  const result = new Set<Feature>()
  grid.forEach((items, key) => {
    const i = Math.round(key / 100),
      j = key - 100 * i
    if (
      Math.abs(wrap(i * 10 + 5 - f.lon)) <= (180 * w) / f.width + 7 &&
      Math.abs(j * 10 + 5 - f.lat) <= (90 * h) / f.height + 7
    )
      for (const item of items) result.add(item)
  })
  return result
}
export function hitArea(data: Layer, f: Frame, w: number, h: number): Hit {
  const lookup = new Map(data.features.map((v) => [v.id, v]))
  return (x, y) =>
    pick(
      data.snapshot!,
      wrap(f.lon + ((x - w / 2) * 360) / f.width),
      f.lat - ((y - h / 2) * 180) / f.height,
    ).map((r) => lookup.get(r.external!.key)!)
}
export function draw(
  canvas: HTMLCanvasElement,
  data: Layer,
  f: Frame,
  w: number,
  h: number,
  chosen?: Feature,
): Hit {
  const d = Math.min(devicePixelRatio, 2)
  if (
    canvas.width !== Math.round(w * d) ||
    canvas.height !== Math.round(h * d)
  ) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  const ctx = canvas.getContext('2d')!
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.scale(d, d)
  const sx = f.width / 360,
    sy = f.height / 180
  const coords = ([lon, lat]: number[]) => [
    w / 2 + wrap(lon - f.lon) * sx,
    h / 2 + (f.lat - lat) * sy,
  ]
  const paths: { path: Path2D; v: Feature; box: number[] }[] = []
  const cells = new Map<string, { x: number; y: number; items: Feature[] }>()
  for (const v of nearby(data.features, f, w, h)) {
    const [x, y] = coords(v.p)
    if (v.line) {
      const path = new Path2D()
      let last = Infinity
      let l = Infinity,
        r = -Infinity,
        t = Infinity,
        b = -Infinity
      for (const pt of v.line) {
        const [u, a] = coords(pt)
        if (Math.abs(u - last) > f.width / 2) path.moveTo(u, a)
        else path.lineTo(u, a)
        last = u
        l = Math.min(l, u)
        r = Math.max(r, u)
        t = Math.min(t, a)
        b = Math.max(b, a)
      }
      if (r < 0 || l > w || t > h || b < 0) continue
      paths.push({ path, v, box: [l, t, r, b] })
    } else if (x >= 0 && x <= w && y >= 0 && y <= h) {
      const size = Math.max(34, 65 - f.zoom * 6)
      const key = Math.floor(x / size) + '/' + Math.floor(y / size)
      const cell = cells.get(key) ?? { x: 0, y: 0, items: [] }
      cell.x += x
      cell.y += y
      cell.items.push(v)
      cells.set(key, cell)
    }
  }
  if (data.source.includes('AWMC')) ctx.setLineDash([5, 3])
  for (const { path } of paths) {
    ctx.lineWidth = f.zoom > 3 ? 1.65 : 0.95
    ctx.strokeStyle = data.source.includes('railroads') ? '#413830' : '#933d1b'
    ctx.stroke(path)
  }
  ctx.setLineDash([])
  const active = paths.find((s) => s.v === chosen)
  if (active) {
    ctx.strokeStyle = '#7e2211'
    ctx.lineWidth = 4
    ctx.stroke(active.path)
  }
  // A second pass joins close symbols on opposite sides of a bucket edge.
  const points: { x: number; y: number; items: Feature[] }[] = []
  for (const cell of cells.values()) {
    const n = cell.items.length,
      x = cell.x / n,
      y = cell.y / n
    const close = points.find(
      (p) =>
        Math.abs(p.x / p.items.length - x) < 28 &&
        Math.hypot(p.x / p.items.length - x, p.y / p.items.length - y) < 28,
    )
    if (close) {
      close.items.push(...cell.items)
      close.x += cell.x
      close.y += cell.y
    } else points.push(cell)
  }
  ctx.font = 'bold 12px sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  for (const cell of points) {
    const n = cell.items.length
    cell.x /= n
    cell.y /= n
    const v = cell.items[0],
      radius =
        n > 1
          ? 12
          : v.year
            ? 9
            : v.value
              ? Math.max(3, Math.min(14, Math.sqrt(v.value) * 0.1))
              : 5
    ctx.beginPath()
    ctx.arc(cell.x, cell.y, radius, 0, Math.PI * 2)
    ctx.fillStyle =
      n > 1 ? '#294b46' : v.value ? '#904218' : v.year ? '#822e1b' : '#225579'
    ctx.fill()
    ctx.strokeStyle = '#fff6da'
    ctx.lineWidth = 1.3
    ctx.stroke()
    if (n > 1 || v.year) {
      ctx.fillStyle = 'white'
      ctx.fillText(n > 1 ? String(n) : '◆', cell.x, cell.y, 22)
    }
    if (v.year) {
      ctx.font = 'bold 16px Georgia'
      ctx.lineWidth = 4
      const max = Math.min(430, w - 18)
      const half = Math.min(max, ctx.measureText(v.title).width) / 2
      const tx = Math.max(half + 7, Math.min(w - half - 7, cell.x))
      const ty = cell.y < 38 ? cell.y + 24 : cell.y - 24
      ctx.strokeText(v.title, tx, ty, max)
      ctx.fillStyle = '#422813'
      ctx.fillText(v.title, tx, ty, max)
    }
  }
  if (chosen && !chosen.line) {
    const [x, y] = coords(chosen.p)
    ctx.beginPath()
    ctx.arc(x, y, 16, 0, Math.PI * 2)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#6c2a19'
    ctx.stroke()
  }
  ctx.resetTransform()
  ctx.lineWidth = 10
  return (x, y) => {
    // Favor the closest center when neighboring touch targets intersect.
    let point: (typeof points)[number] | undefined
    let nearest = 22
    for (const v of points) {
      const dx = v.x - x
      if (Math.abs(dx) > nearest) continue
      const d = Math.hypot(dx, v.y - y)
      if (d < nearest && (v.items.length > 1 || d < 14)) {
        point = v
        nearest = d
      }
    }
    if (point) return point.items
    const line = paths.find(
      ({ box: [l, t, r, b], path }) =>
        x >= l - 6 &&
        x <= r + 6 &&
        y >= t - 6 &&
        y <= b + 6 &&
        ctx.isPointInStroke(path, x, y),
    )
    return line ? [line.v] : []
  }
}
