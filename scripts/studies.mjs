import fs from 'node:fs'
import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const read = (p) => fs.readFileSync(p, 'utf8'),
  json = (p) => JSON.parse(read(p)),
  write = (p, v) => {
    const s = JSON.stringify(v)
    if (process.argv.includes('--write')) fs.writeFileSync(p, s)
    else assert.equal(read(p), s, p)
  }
const root = 'src/studies/',
  places = json(root + 'places.json'),
  metrics = json(root + 'metrics.json'),
  pins = json('research/indicators.json'),
  cross = json(root + 'crosswalk.json'),
  profiles = json('src/library/profiles.json'),
  world = json(root + 'globalData.json')
const connections = json('research/connections.json')
const studies = [],
  events = [],
  coverage = {},
  refs = json('research/references.json')
for (const p of profiles) {
  const original = json('public/library/' + p.id + '.json')
  const modern = cross[p.id]
  assert.equal(!!modern, !p.end)
  if (modern) assert(places[modern] && places[modern][1] !== 'Aggregate')
  const sections = []
  for (const line of read('research/readings.txt').trim().split('\n')) {
    const [entity, cats, title, q, text, ref] = line.split('|')
    if (entity !== p.id) continue
    const categories = cats.split(' ').map(Number)
    assert(
      categories.every((c) => c >= 1 && c <= 15) &&
        refs[ref] &&
        original.refs.includes(ref) &&
        text.length > 100,
    )
    sections.push({
      id: p.id + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      entity,
      categories,
      title,
      q,
      text,
      ref: refs[ref],
      scope: p.extent ?? original.extent,
      start: p.start,
      end: p.end,
      status: 'partial',
      reviewed: /^p(9|10)-/.test(ref) ? '2026-12-13' : '2026-12-12',
    })
  }
  assert(sections.length)
  studies.push(...sections)
  for (const e of original.events) {
    const year = e.date.year
    const joint = connections.shared[year]?.entities.includes(p.id)
      ? connections.shared[year]
      : undefined
    const id = joint?.id ?? p.id + '-' + year
    const existing = events.find((v) => v.id === id)
    const perspective = { entity: p.id, title: e.title, refs: e.refs }
    if (existing) {
      assert(joint && year === existing.year)
      existing.views.push(perspective)
    } else
      events.push({
        id,
        title: joint?.name ?? e.title,
        year,
        precision: e.date.precision,
        views: [perspective],
      })
  }
  coverage[p.id] = Array.from({ length: 15 }, (_, i) => ({
    category: i + 1,
    notes: sections
      .filter((s) => s.categories.includes(i + 1))
      .map((s) => s.id),
    series: metrics
      .filter((m) => modern && m.category === i + 1 && m.scope.includes(modern))
      .map((m) => m.id),
    existing: i === 0 ? 'government' : i === 14 ? 'events' : null,
  }))
}
assert.equal(
  studies.length,
  read('research/readings.txt').trim().split('\n').length,
)
assert.equal(
  new Set([...events, ...studies, ...metrics].map((x) => x.id)).size,
  events.length + studies.length + metrics.length,
)
let observations = 0
for (const m of metrics) {
  const blob = fs.readFileSync('public/series/' + m.file),
    pin = pins[m.id]
  assert.equal(createHash('sha256').update(blob).digest('hex'), pin.output)
  const d = JSON.parse(gunzipSync(blob))
  assert(
    d.id === m.id &&
      m.unit &&
      m.release &&
      d.definition === pin.definition &&
      d.provider === pin.provider &&
      pin.license === 'CC BY 4.0',
  )
  assert.deepEqual(Object.keys(d.rows), m.scope)
  let count = 0
  for (const [k, row] of Object.entries(d.rows)) {
    assert(places[k])
    if (places[k][1] === 'Aggregate') assert.deepEqual(row, world[m.id][k])
    for (const [y, v] of Object.entries(row)) {
      assert(
        Number.isInteger(+y) &&
          +y >= m.start &&
          +y <= m.end &&
          v.trim() &&
          Number.isFinite(+v),
      )
      count++
    }
  }
  assert.equal(count, m.count)
  observations += count
}
for (const [y, a, b] of json(root + 'early.json').rows)
  assert(y && a > 0 && a <= b)
for (let c = 1; c <= 15; c++)
  assert(
    metrics.some((m) => m.category === c) ||
      studies.some((s) => s.categories.includes(c)),
  )
write(root + 'notes.json', studies)
write(root + 'events.json', events)
write('research/study-coverage.json', coverage)
console.log({
  observations,
  notes: studies.length,
  metrics: metrics.length,
  events: events.length,
  profiles: profiles.length,
})

const people = connections.people.map(([id, name, entity, year, role]) => {
  const note = studies.find((n) => n.entity === entity)
  const event = events.find(
    (e) => e.year === year && e.views.some((v) => v.entity === entity),
  )
  assert(note && (!year || event))
  return {
    id,
    name,
    entity,
    role,
    year,
    event: event?.id,
    source: year
      ? event.views.find((v) => v.entity === entity).refs
      : [note.ref],
    reading: note.id,
  }
})
assert.equal(new Set(people.map((p) => p.id)).size, people.length)
write(root + 'people.json', people)
console.log({ people: people.length })
