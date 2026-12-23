import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { stories, difference } from '../src/compare/model.ts'
import { profiles, cities, entity } from '../src/library/records.ts'
const read = (f) => JSON.parse(readFileSync(f))
const pairs = read('research/pairs.json'),
  metrics = read('src/studies/metrics.json'),
  areas = read('src/studies/places.json')
const scenes = read('src/compare/scenes.json')
const artwork = new Set(read('public/visual/index.json').map((w) => w.id))
for (const [city, links] of Object.entries(scenes)) {
  assert.ok(
    cities.some(([id]) => id === city) &&
      links.length &&
      links.every((id) => artwork.has(id)),
  )
}
const works = new Set(),
  summary = {
    images: 0,
    bytes: 0,
    aligned: 0,
    pairs: [],
    profiles: profiles.length,
    places: new Set(cities.map((c) => c[0])).size,
    areas: Object.values(areas).filter((v) => v[1] !== 'Aggregate').length,
    indicators: metrics.length,
    empires: {},
    stories: [],
  }
for (const pair of pairs) {
  assert.ok(!summary.pairs.includes(pair.id))
  summary.pairs.push(pair.id)
  assert.ok(!pair.place || cities.some((c) => c[0] === pair.place))
  assert.ok(!pair.entity || entity(pair.entity))
  assert.equal(pair.images.length, 2)
  const dates = pair.images.map((i) => i.observed ?? String(i.year))
  assert.ok(
    dates[0] < dates[1] &&
      dates.every(
        (d, j) =>
          Number(d.slice(0, 4)) === pair.images[j].year &&
          Number.isFinite(Date.parse(d)),
      ),
  )
  const dims = []
  for (const i of pair.images) {
    for (const key of ['source', 'download', 'terms'])
      assert.equal(new URL(i[key]).protocol, 'https:')
    assert.ok(
      i.creator &&
        i.license &&
        i.description &&
        i.year <= new Date().getUTCFullYear(),
    )
    assert.match(i.sha256, /^[0-9a-f]{64}$/)
    assert.ok(!works.has(i.sha256))
    works.add(i.sha256)
    const img = readFileSync('public/pairs/' + i.id + '.webp')
    const { width, height, format } = await sharp(img).metadata()
    assert.equal(format, 'webp')
    dims.push([width, height])
    // The page keeps the room for a picture that has not come yet.
    assert.deepEqual([i.width, i.height], [width, height])
    summary.bytes += img.length
    summary.images++
    assert.equal(createHash('sha256').update(img).digest('hex'), i.outputHash)
  }
  if (pair.aligned) {
    assert.deepEqual(dims[0], dims[1])
    assert.equal(pair.images[0].source, pair.images[1].source)
    summary.aligned++
  }
}
for (const p of profiles.filter((x) => x.type === 'Empire')) {
  const v = read('public/library/' + p.id + '.json')
  assert.ok(v.events.length)
  summary.empires[p.id] = p.maps.map(([year]) => year)
  for (const [year] of p.maps)
    assert.ok(year >= p.start.year && year <= p.end.year)
}
for (const [mode, title, , , o] of stories) {
  if (o.a && mode !== 'stats') assert.ok(entity(o.a))
  if (o.b && mode !== 'stats') assert.ok(entity(o.b))
  if (o.place) assert.ok(cities.some(([id]) => id === o.place))
  if (o.pair) assert.ok(summary.pairs.includes(o.pair))
  if (o.m || o.layer) {
    const m = metrics.find((m) => m.id === (o.m || o.layer))
    const pack = JSON.parse(gunzipSync(readFileSync('public/series/' + m.file)))
    assert.equal(pack.id, m.id)
    if (o.m) {
      const a = pack.rows[o.a][o.x],
        b = pack.rows[o.b][o.y]
      assert.ok(a !== undefined && b !== undefined && difference(+a, +b))
    }
  }
  summary.stories.push(title)
}
writeFileSync(
  'research/comparison-coverage.json',
  JSON.stringify(summary, null, 2) + '\n',
)
console.log(
  summary.images,
  'photos,',
  summary.aligned,
  'shared frames,',
  summary.stories.length,
  'curated changes,',
  summary.bytes,
  'bytes',
)
