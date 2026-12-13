import { stops, get, journeys, stories, era } from '../src/discover/routes.ts'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = (f) => JSON.parse(readFileSync(f))
const works = read('public/visual/index.json'),
  pairs = read('research/pairs.json')
const records = stops.map((s) => {
  const pair = pairs.find((p) => p.id === s.pair)
  const art =
    works.find((a) => a.id === s.art) ||
    pair?.images.find((i) => i.id === s.art)
  assert.ok(
    art?.license &&
      art.creator &&
      art.source.startsWith('https://') &&
      art.terms,
  )
  assert.ok(!s.pair || pair)
  assert.ok(
    s.date &&
      s.location &&
      s.year &&
      s.year <= new Date().getFullYear() &&
      s.text.length > 75,
  )
  assert.ok(
    !s.scale ||
      (s.ref.startsWith('https://en.wikipedia.org/wiki/') &&
        s.point.length === 2),
  )
  assert.ok(
    !s.point.length ||
      (s.point.length === 2 &&
        Math.abs(s.point[0]) <= 180 &&
        Math.abs(s.point[1]) <= 90),
  )
  if (s.point.length && !s.ref)
    assert.ok(
      Object.values(read('public/library/cities.json'))
        .flat()
        .some(
          (c) =>
            !c.year &&
            c.name === s.location &&
            String(c.point) === String(s.point),
        ),
    )
  return {
    ...s,
    era: era(s),
    source: art.source,
    license: art.license,
    entity: art.entity || pair?.entity,
  }
})
const all = [...journeys, ...stories]
for (const j of all) {
  assert.ok(
    j.description &&
      j.ids.every((id) => get(id)) &&
      new Set(j.ids).size === j.ids.length,
  )
  assert.ok(j.ids.length >= (j.relation ? 2 : 3))
}
assert.equal(
  new Set([...stops, ...all].map((s) => s.id)).size,
  stops.length + all.length,
)
assert.equal(new Set(stops.map((s) => s.art)).size, stops.length)
writeFileSync(
  'research/discovery.json',
  JSON.stringify({ records, journeys, stories }, null, 2) + '\n',
)
console.log(
  stops.length,
  'discoveries incl.',
  stops.filter((s) => s.scale).length,
  'projects,',
  journeys.length,
  'journeys,',
  stories.length,
  'stories,',
  stops.filter((s) => s.point.length).length,
  'points',
)
