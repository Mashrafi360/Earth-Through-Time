// Give every mapped territory a pigment slot. Neighbours differ, a polity keeps
// its slot from one survey to the next, and dependencies share their ruler's.
// Usage: node scripts/tints.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { timeline, MODERN } from '../src/dates.ts'
import { entry } from '../src/data/political.ts'
import { nameOf } from '../src/data/names.ts'
import { mapped } from '../src/library/records.ts'
const units = JSON.parse(readFileSync('src/library/units.json'))
const packs = JSON.parse(readFileSync('src/library/maps.json'))
const extra = (y) =>
  packs.find(
    (m) =>
      m.id ===
      (y === MODERN
        ? 'modern'
        : m.source === 'clio'
          ? 'clio-' + y
          : m.source === 'awmc'
            ? 'awmc-' + y
            : 'europe-' + y),
  )
const index = new Map(units.map(([m, k], i) => [m + '/' + k, 20000 + i]))
const W = 1800,
  H = 900,
  COLOURS = 8
function read(year) {
  const more = extra(year)
  const file = more
    ? 'public/maps/' + more.file
    : 'public/history/' + entry(year).file
  const { rows } = JSON.parse(gunzipSync(readFileSync(file)))
  return rows.map((r) => {
    const code = more ? index.get(more.id + '/' + r.key) : r.gwcode
    const name = more ? r.label : nameOf(r, year)
    return { ...r, code, id: mapped(year, code)?.id ?? name }
  })
}
function raster(rows) {
  const grid = new Int16Array(W * H).fill(-1)
  const order = rows
    .map((r, i) => i)
    .sort((a, b) => rows[b].area - rows[a].area)
  for (const i of order)
    for (const poly of rows[i].polygons) {
      const box = poly[0].reduce(
        (b, p) => [Math.min(b[0], p[1]), Math.max(b[1], p[1])],
        [90, -90],
      )
      for (
        let y = Math.floor(((90 - box[1]) / 180) * H);
        y <= ((90 - box[0]) / 180) * H;
        y++
      ) {
        const lat = 90 - ((y + 0.5) / H) * 180,
          cuts = []
        for (const ring of poly)
          for (let j = 1; j < ring.length; j++) {
            const [ax, ay] = ring[j - 1],
              [bx, by] = ring[j]
            if (ay > lat !== by > lat)
              cuts.push(ax + ((lat - ay) / (by - ay)) * (bx - ax))
          }
        cuts.sort((a, b) => a - b)
        for (let c = 0; c + 1 < cuts.length; c += 2)
          for (
            let x = Math.max(0, Math.round(((cuts[c] + 180) / 360) * W));
            x < Math.min(W, Math.round(((cuts[c + 1] + 180) / 360) * W));
            x++
          )
            if (y >= 0 && y < H) grid[y * W + x] = i
      }
    }
  return grid
}
const memory = new Map(),
  out = {}
let clashes = 0
for (const year of [...timeline, MODERN]) {
  const rows = read(year),
    grid = raster(rows)
  const ruler = (r) => {
    const owner = rows.find(
      (o) => String(o.gwcode) === String(r.owner) && o !== r,
    )
    return owner && r.status && r.status !== 'independent' ? ruler(owner) : r
  }
  const group = rows.map((r) => ruler(r).id)
  const touch = new Map()
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = grid[y * W + x]
      if (a < 0) continue
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [3, 0],
        [0, 3],
        [2, 2],
        [-2, 2],
      ]) {
        const b = y + dy < H ? grid[(y + dy) * W + ((x + dx + W) % W)] : -1
        if (b < 0 || group[a] === group[b]) continue
        for (const [p, q] of [
          [a, b],
          [b, a],
        ]) {
          if (!touch.has(group[p])) touch.set(group[p], new Map())
          const m = touch.get(group[p])
          m.set(group[q], (m.get(group[q]) ?? 0) + 1)
        }
      }
    }
  const size = new Map()
  rows.forEach((r, i) => size.set(group[i], (size.get(group[i]) ?? 0) + r.area))
  const chosen = new Map(),
    used = Array(COLOURS).fill(0)
  for (const id of [...size.keys()].sort((a, b) => size.get(b) - size.get(a))) {
    const cost = Array.from(
      { length: COLOURS },
      (_, c) => used[c] * 0.6 + (memory.get(id) === c ? -40 : 0),
    )
    for (const [other, n] of touch.get(id) ?? [])
      if (chosen.has(other)) cost[chosen.get(other)] += 60 + n
    const c = cost.indexOf(Math.min(...cost))
    if (cost[c] >= 60) clashes++
    chosen.set(id, c)
    memory.set(id, c)
    used[c] += Math.sqrt(size.get(id)) / 1000 + 1
  }
  out[year] = rows.map((r, i) => chosen.get(group[i])).join('')
}
const text = JSON.stringify(out),
  path = 'src/planet/tints.json'
if (process.argv.includes('--check')) {
  if (JSON.stringify(JSON.parse(readFileSync(path))) !== text)
    throw Error('Pigment slots are out of date')
  console.log('Pigment slots match ' + Object.keys(out).length + ' surveys')
} else {
  writeFileSync(path, text + '\n')
  console.log(Object.keys(out).length, 'surveys,', clashes, 'neighbour clashes')
}
