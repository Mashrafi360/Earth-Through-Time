import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
const read = (p) => JSON.parse(readFileSync(p))
const list = read('public/visual/index.json'),
  pinned = read('research/visuals.json')
const stats = {
  works: list.length,
  variants: 0,
  bytes: 0,
  bySize: [],
  profiles: {},
  events: [],
  sourcesVerified: '2026-12-12 – 2026-12-22',
}
const keys = ['kind', 'region', 'era', 'category', 'provider', 'license']
for (const k of keys) stats[k] = {}
const entities = Object.fromEntries(
  readdirSync('public/library')
    .filter((f) => f.endsWith('.json'))
    .map((f) => read('public/library/' + f))
    .filter((a) => a.events && a.name)
    .map((a) => [a.id, a]),
)
for (const { name } of Object.values(entities)) stats.profiles[name] = 0
assert.equal(
  Object.keys(entities).length,
  read('src/library/profiles.json').length,
)
assert.deepEqual(
  JSON.parse(gunzipSync(readFileSync('public/visual/index.bin'))),
  list,
)
assert.equal(list.length, pinned.length)
for (const k of ['id', 'source', 'hash'])
  assert.equal(new Set(list.map((r) => r[k])).size, list.length, k)
for (const [i, { variants, width, height, ...a }] of list.entries()) {
  assert.deepEqual(a, pinned[i])
  assert.match(a.hash, /^[a-f0-9]{64}$/)
  assert.match(a.id, /^((wm|si|oi)-[a-f0-9]+|(cma|met)-\d+)$/)
  for (const k of [
    'title',
    'caption',
    'location',
    'creator',
    'date',
    'kind',
    'depicted',
    'provider',
    'license',
    'note',
    'alt',
    'era',
    'region',
  ])
    assert.ok(a[k]?.trim() && a[k] !== '[]', a.id + ' ' + k)
  for (const k of ['source', 'terms', 'download'])
    assert.equal(new URL(a[k]).protocol, 'https:')
  if (
    [
      'Cleveland Museum of Art',
      'Smithsonian',
      'Metropolitan Museum of Art',
    ].includes(a.provider)
  )
    assert.equal(a.license, 'CC0')
  else if (a.provider === 'Flickr') {
    // The record says who took the photograph and where its facts were checked.
    assert.ok(a.original)
    assert.equal(a.license, 'CC BY 2.0')
    assert.match(a.creator, / by /)
    assert.ok(a.facts[0].trim())
    assert.equal(new URL(a.facts[1]).protocol, 'https:')
  } else {
    assert.equal(a.provider, 'Wikimedia Commons')
    assert.ok(a.original)
    assert.match(a.license, /^(Public domain|CC0|CC BY(-SA)? [234]\.0)$/)
  }
  assert.ok(Number.isInteger(a.category) && a.category > 0 && a.category <= 15)
  if (a.entity) {
    const p = entities[a.entity]
    assert.ok(p, a.entity)
    stats.profiles[p.name]++
    if (a.event) {
      assert.ok(p.events.some((e) => e.date.year === a.event))
      stats.events.push([a.entity, a.event, a.id])
    }
  }
  for (const k of keys) stats[k][a[k]] = 1 + (stats[k][a[k]] || 0)
  assert.ok(variants.length > 0 && variants.length <= 3)
  for (const [j, v] of variants.entries()) {
    const buf = readFileSync('public/visual/' + v.file)
    const meta = await sharp(buf).metadata()
    assert.equal(
      v.file,
      a.id +
        '-' +
        createHash('sha256').update(buf).digest('hex').slice(0, 10) +
        '.webp',
    )
    assert.deepEqual(
      [meta.width, meta.height, meta.format, buf.length],
      [v.w, v.h, 'webp', v.bytes],
    )
    assert.ok(
      v.w > (variants[j - 1]?.w || 0) &&
        v.w <= Math.min(width, [360, 900, 1800][j]) &&
        v.h <= height,
    )
    stats.variants++
    stats.bytes += v.bytes
    const s = (stats.bySize[j] ??= {
      maxWidth: [360, 900, 1800][j],
      files: 0,
      bytes: 0,
    })
    s.files++
    s.bytes += v.bytes
  }
}
assert.equal(Object.keys(stats.category).length, 15)
assert.ok(Object.values(stats.profiles).every(Boolean))
writeFileSync(
  'research/visual-coverage.json',
  JSON.stringify(stats, null, 2) + '\n',
)
console.log(
  stats.works,
  'distinct works, ' +
    Object.keys(entities).length +
    ' linked profiles, 15 categories,',
  stats.variants,
  'verified WebPs,',
  stats.bytes,
  'bytes',
)
