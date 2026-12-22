// Turning points and tours: checked here, then split into a short index that
// the map loads at once and the longer text it asks for later.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const rows = (f) =>
  readFileSync(f, 'utf8')
    .split('\n')
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split('|').map((s) => s.trim()))
const read = (f) => JSON.parse(readFileSync(f))
const problems = [],
  need = (ok, text) => ok || problems.push(text)
const profiles = new Set(read('src/library/profiles.json').map((p) => p.id)),
  works = new Set(read('public/visual/index.json').map((w) => w.id)),
  index = [],
  text = {},
  used = new Map()
let last = -Infinity
for (const r of rows('research/moments.txt')) {
  const [id, when, title, place, spot, of, refs, what, why, art = ''] = r,
    year = Number(when.replace('~', '')),
    at = spot.split(',').map(Number),
    sources = refs.split(' '),
    societies = of ? of.split(' ') : []
  need(/^[a-z0-9]+$/.test(id) && !text[id], id + ' is not a new id')
  need(Number.isInteger(year) && year, id + ' has no year')
  need(year >= last, id + ' is out of order')
  last = year
  need(title.length <= 44, id + ' has a long title')
  need(
    at.length === 2 && Math.abs(at[0]) <= 180 && Math.abs(at[1]) <= 90,
    id + ' has no place',
  )
  need(place && what.length > 40 && why.length > 40, id + ' is too short')
  need((what + why).length < 350, id + ' is too long')
  need(
    sources.length && sources.every((u) => /^https:\/\/\S+$/.test(u)),
    id + ' has a bad source',
  )
  for (const s of societies)
    need(profiles.has(s), `${id} points to ${s}, which has no story`)
  if (art) {
    need(works.has(art), `${id} asks for the picture ${art}`)
    need(!used.has(art), `${id} and ${used.get(art)} share a picture`)
    used.set(art, id)
  }
  index.push({
    id,
    year,
    ...(when.startsWith('~') && { about: true }),
    title,
    place,
    at,
    of: societies,
    ...(art && { art }),
  })
  text[id] = { what, why, refs: sources }
}
const tours = rows('research/tours.txt').map(([id, title, about, ids]) => ({
  id,
  title,
  text: about,
  ids: ids.split(' '),
}))
need(new Set(tours.map((t) => t.id)).size === tours.length, 'a tour repeats')
for (const t of tours) {
  need(t.ids.length >= 5, t.id + ' is a short tour')
  need(new Set(t.ids).size === t.ids.length, t.id + ' visits a place twice')
  for (const id of t.ids) need(text[id], `${t.id} leads to a missing ${id}`)
}
const files = {
  'src/time/moments.json': index,
  'src/time/moment-text.json': text,
  'src/time/tours.json': tours,
}
for (const [f, v] of Object.entries(files)) {
  const s = JSON.stringify(v) + '\n'
  if (!process.argv.includes('--check')) writeFileSync(f, s)
  else
    need(
      existsSync(f) && readFileSync(f, 'utf8') === s,
      f + ' is out of date. Run node scripts/moments.mjs',
    )
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(
  `${index.length} turning points, ${used.size} with a picture, ${tours.length} tours`,
)
