import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const read = (p) => JSON.parse(readFileSync(p))
const m = read('research/layers.json'),
  keys = read('src/layers/keys.json'),
  stops = read('src/layers/stops.json')
const place = read('src/studies/places.json')
assert.deepEqual(m.packs, keys.packs)
const units = read('src/library/units.json').filter(
  ([name]) => name === 'modern',
)
const code = new Map(units.map(([, key, name]) => [key, name]))
assert.equal(code.size, units.length)
for (const [k, v] of Object.entries(m.matches)) {
  assert.equal(code.get(k), v)
  assert.ok(place[k] && place[k][1] !== 'Aggregate')
}
const valid = ([x, y]) =>
  Number.isFinite(x) &&
  Number.isFinite(y) &&
  Math.abs(x) <= 180 &&
  Math.abs(y) <= 90
const decode = (p) => JSON.parse(gunzipSync(p))
let density
for (const [id, a] of Object.entries(m.packs)) {
  const file = readFileSync('public/layers/' + a.file)
  assert.equal(createHash('sha256').update(file).digest('hex'), a.sha256)
  assert.ok(a.license && a.source && a.edition)
  const list = decode(file)
  assert.equal(Object.keys(list).length, a.count)
  console.log(id, a.count, a.bytes)
  if (id === 'density') {
    density = list
    continue
  }
  assert.equal(new Set(list.map((v) => v.id)).size, list.length, id)
  for (const v of list) {
    assert.ok(v.id && v.title && v.detail && valid(v.p))
    if (['roads', 'railroads', 'ancientRoads', 'waterways'].includes(id))
      assert.ok(
        v.line.length > 1 &&
          v.line.every(
            (p, i) =>
              valid(p) && (!i || Math.abs(p[0] - v.line[i - 1][0]) <= 180),
          ),
      )
    if (id === 'markets') {
      assert.ok(stops.markets.includes(v.year) && /^https:\/\//.test(v.url))
      const city = read('public/library/cities.json')[v.id].find(
        (c) => c.year === v.year,
      )
      assert.ok(city && city.credit === v.url && city.entity === v.entity)
      assert.deepEqual(city.point, v.p)
    }
    if (id === 'plants')
      assert.ok(
        v.value > 0 &&
          Number.isFinite(v.value) &&
          v.detail.endsWith(' · United States of America'),
      )
    if (id === 'events') {
      const p = read('public/library/' + v.entity + '.json')
      assert.ok(
        keys.events.includes(v.year) &&
          p.events.some(
            (e) =>
              e.date.year === v.year &&
              e.text === v.detail &&
              e.refs.some((i) => p.sources[i] === v.url),
          ) &&
          /^https:/.test(v.url),
      )
    }
  }
}
let total = 0
for (const a of [
  ...read('src/studies/metrics.json'),
  {
    id: 'density',
    unit: 'people/km²',
    start: -10000,
    end: 2023,
    source: m.packs.density.source,
  },
]) {
  const rows = a.file
    ? decode(readFileSync('public/series/' + a.file)).rows
    : density
  const dates = new Set(),
    cuts = keys.cuts[a.id]
  assert.ok(
    a.unit &&
      a.source &&
      cuts.length > 0 &&
      cuts.every((v, i) => Number.isFinite(v) && (!i || v > cuts[i - 1])),
  )
  let count = 0
  for (const [k, r] of Object.entries(rows)) {
    if (!m.matches[k]) {
      assert.ok(a.file)
      continue
    }
    for (const [y, n] of Object.entries(r)) {
      assert.ok(
        +y &&
          Number.isInteger(+y) &&
          +y >= a.start &&
          +y <= a.end &&
          n != null &&
          n !== '' &&
          Number.isFinite(+n),
      )
      dates.add(+y)
      count++
    }
  }
  assert.equal(count, m.observations[a.id])
  assert.ok(
    stops[a.id].length &&
      stops[a.id].every((v, i, s) => dates.has(v) && (!i || v > s[i - 1])),
  )
  total += count
  console.log(
    a.id,
    count,
    Math.min(...dates),
    Math.max(...dates),
    dates.size,
    'dates',
  )
}
console.log(
  'Mapped values',
  total,
  'matches',
  Object.keys(m.matches).length,
  'modern units',
  units.length,
)
