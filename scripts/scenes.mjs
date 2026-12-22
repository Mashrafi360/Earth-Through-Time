// Words and places written for the scenes must agree with the records.
import { readFileSync } from 'node:fs'
import { dated } from '../src/journeys/dated.ts'
import { stops, journeys } from '../src/discover/routes.ts'
import { profiles } from '../src/library/records.ts'
const read = (f) => JSON.parse(readFileSync(f)),
  events = read('src/studies/events.json'),
  headlines = read('src/time/headlines.json'),
  sites = read('src/story/sites.json'),
  problems = [],
  need = (ok, text) => ok || problems.push(text),
  known = new Set(profiles.map((p) => p.id)),
  ids = new Set(events.map((e) => e.id))
for (const e of events) {
  const h = headlines[e.id]
  need(h, e.id + ' has no headline')
  need(!h || h.length <= 64, e.id + ' headline is too long for the river')
}
for (const id in headlines) need(ids.has(id), id + ' is not an event')
for (const [id, s] of Object.entries(sites)) {
  need(known.has(id), id + ' is not a profile')
  need(
    Math.abs(s.at[0]) <= 180 && Math.abs(s.at[1]) <= 90 && s.name,
    id + ' has a bad position',
  )
  need(/^https:/.test(s.source), id + ' has no source')
}
// A large date may drop detail from the record. It may never add any.
for (const s of stops) {
  const d = dated(s.date, s.year)
  const words = s.date.replace(/first/i, '1').replace(/fourth/i, '4')
  for (const n of d.main.match(/\d+/g) ?? [])
    need(
      words.includes(n) || /^about/.test(d.pre ?? ''),
      `${s.id} shows ${d.main} but the record says ${s.date}`,
    )
}
for (const j of journeys)
  for (const id of j.ids)
    need(
      stops.some((s) => s.id === id),
      `${j.id} leads to a missing stop ${id}`,
    )
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(
  `${events.length} headlines, ${Object.keys(sites).length} sites and ${stops.length} dates agree with their records`,
)
