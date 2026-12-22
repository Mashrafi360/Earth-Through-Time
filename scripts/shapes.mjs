// Small outlines of each profiled polity on every date it is mapped, in one
// equal-area frame per polity so sizes can be compared by eye.
// Usage: node scripts/shapes.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { profiles } from '../src/library/records.ts'
import { entry } from '../src/data/political.ts'
import { MODERN } from '../src/dates.ts'
const read = (f) => JSON.parse(readFileSync(f)),
  packs = read('src/library/maps.json'),
  units = read('src/library/units.json'),
  index = new Map(units.map(([m, k], i) => [m + '/' + k, 20000 + i])),
  R = Math.PI / 180,
  cache = new Map()
function rows(year) {
  if (!cache.has(year)) {
    const pack = packs.find((m) =>
        m.id === 'modern'
          ? year === MODERN
          : m.id === m.source.replace('gw', 'europe') + '-' + year ||
            m.id === 'europe-' + year,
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
function project([lon0, lat0]) {
  const s0 = Math.sin(lat0 * R),
    c0 = Math.cos(lat0 * R)
  return ([lon, lat]) => {
    const l = (lon - lon0) * R,
      s = Math.sin(lat * R),
      c = Math.cos(lat * R),
      d = 1 + s0 * s + c0 * c * Math.cos(l),
      k = Math.sqrt(2 / Math.max(d, 1e-6)) * 6371
    return [k * c * Math.sin(l), -k * (c0 * s - s0 * c * Math.cos(l))]
  }
}
function thin(ring, tolerance) {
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
const area = (ring) =>
  ring.reduce(
    (n, p, i) => n + (i ? ring[i - 1][0] * p[1] - p[0] * ring[i - 1][1] : 0),
    0,
  ) / 2
const out = {},
  sizes = [],
  UNIT = 4
// The largest mapped extent on its own, in units of four kilometres.
function largest(id, y, polys, km) {
  const rings = polys.flat().filter((r) => Math.abs(area(r)) > 500),
    all = rings.flat(),
    x0 = Math.min(...all.map((p) => p[0])),
    y0 = Math.min(...all.map((p) => p[1])),
    x1 = Math.max(...all.map((p) => p[0])),
    y1 = Math.max(...all.map((p) => p[1])),
    d = rings
      .map((r) => {
        const q = thin(r, 7).map(([a, b]) => [
          Math.round((a - x0) / UNIT),
          Math.round((b - y0) / UNIT),
        ])
        return q.length < 4
          ? ''
          : 'M' +
              q[0].join(' ') +
              'l' +
              q
                .slice(1, -1)
                .map((v, i) => [v[0] - q[i][0], v[1] - q[i][1]].join(' '))
                .join(' ') +
              'z'
      })
      .join('')
  return [
    id,
    y,
    Math.round((x1 - x0) / UNIT),
    Math.round((y1 - y0) / UNIT),
    km,
    d,
  ]
}
for (const p of profiles) {
  const maps = p.maps
    .map(([y, code]) => [y || MODERN, rows(y || MODERN).get(code)])
    .filter(([, r]) => r)
  if (!maps.length) continue
  const biggest = maps.toSorted((a, b) => b[1].area - a[1].area)[0][1],
    to = project(biggest.center),
    made = maps.map(([y, r]) => [
      y,
      r.polygons.map((poly) => poly.map((ring) => ring.map(to))),
    ])
  let box = [1e9, 1e9, -1e9, -1e9]
  for (const [, polys] of made)
    for (const poly of polys) {
      if (Math.abs(area(poly[0])) < 4000) continue
      for (const [x, y] of poly[0])
        box = [
          Math.min(box[0], x),
          Math.min(box[1], y),
          Math.max(box[2], x),
          Math.max(box[3], y),
        ]
    }
  const size = Math.max(box[2] - box[0], box[3] - box[1]),
    k = 1000 / size,
    dates = {}
  for (const [y, polys] of made.sort((a, b) => a[0] - b[0])) {
    let d = '',
      km = 0
    for (const poly of polys) {
      poly.forEach((ring, i) => (km += (i ? -1 : 1) * Math.abs(area(ring))))
      for (const ring of poly) {
        if (Math.abs(area(ring)) * k * k < 160) continue
        const q = thin(ring, 4 / k).map(([a, b]) => [
          Math.round((a - box[0]) * k),
          Math.round((b - box[1]) * k),
        ])
        if (q.length < 4) continue
        d +=
          'M' +
          q
            .slice(0, -1)
            .map((v) => v.join(' '))
            .join('L') +
          'Z'
      }
    }
    // Generalised outlines only support a rounded figure.
    dates[y] = [d, Number(km.toPrecision(2))]
  }
  const [top, polys] = made.find(
    ([y]) => dates[y][1] === Math.max(...Object.values(dates).map((d) => d[1])),
  )
  sizes.push(largest(p.id, top, polys, dates[top][1]))
  out[p.id] = {
    w: Math.round((box[2] - box[0]) * k),
    h: Math.round((box[3] - box[1]) * k),
    km: Math.round(size),
    dates,
  }
}
const text = JSON.stringify(out),
  path = 'public/library/shapes.json',
  big = 'public/library/sizes.json'
sizes.sort((a, b) => b[4] - a[4])
if (process.argv.includes('--check')) {
  if (
    JSON.stringify(read(path)) !== text ||
    JSON.stringify(read(big)) !== JSON.stringify(sizes)
  )
    throw Error('Outlines are out of date')
  console.log('Outlines match for ' + Object.keys(out).length + ' polities')
} else {
  writeFileSync(path, text + '\n')
  writeFileSync(big, JSON.stringify(sizes) + '\n')
  console.log('sizes', (JSON.stringify(sizes).length / 1024) | 0, 'KB')
  console.log(
    Object.keys(out).length,
    'polities',
    (text.length / 1024) | 0,
    'KB',
    Object.values(out).reduce((n, o) => n + Object.keys(o.dates).length, 0),
    'outlines',
  )
  for (const id of ['rome', 'ottoman', 'mughal', 'russian', 'usa'])
    console.log(
      id,
      Object.entries(out[id]?.dates ?? {})
        .map(([y, v]) => y + ':' + v[1])
        .join(' '),
    )
}
