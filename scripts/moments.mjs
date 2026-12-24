// Turning points and tours: checked here, then split into a short index that
// the map loads at once and the longer text it asks for later.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { MODERN, timeline } from '../src/dates.ts'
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
  used = new Map(),
  // How many events history tells at each map while it plays.
  told = new Map(),
  // Maps that name the event to stand beside them.
  leads = new Set(),
  // The longest month, so 29 February passes and 31 April does not.
  days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  // The map nearest to a year, as in src/app/director.ts.
  mapOf = (year) => {
    const y = timeline.reduce((a, b) =>
      Math.abs(b - year) < Math.abs(a - year) ? b : a,
    )
    return year - y > 2022 - year ? MODERN : y
  }
let last = [-Infinity, 0, 0]
for (const r of rows('research/moments.txt')) {
  const [id, when, title, place, spot, of, refs, what, why] = r,
    [art = '', mark = ''] = r.slice(9),
    aside = mark === 'aside',
    lead = mark === 'lead',
    [, about, y, month = 0, day = 0] = (
      /^(~?)(-?\d+)(?:-(\d\d)(?:-(\d\d))?)?$/.exec(when) ?? []
    ).map((n, i) => (i > 1 ? Number(n ?? 0) : n)),
    year = y ?? NaN,
    at = spot.split(',').map(Number),
    sources = refs.split(' '),
    societies = of ? of.split(' ') : []
  need(/^[a-z0-9]+$/.test(id) && !text[id], id + ' is not a new id')
  need(Number.isInteger(year) && year, id + ' has no year')
  need(!(about && month), id + ' has a month but is approximate')
  need(
    month <= 12 && day <= (days[month - 1] ?? 0),
    `${id} has an impossible date`,
  )
  // Without a month there is nothing to compare inside a year.
  need(
    year > last[0] ||
      (year === last[0] &&
        (!month ||
          !last[1] ||
          month > last[1] ||
          (month === last[1] && day >= last[2]))),
    id + ' is out of order',
  )
  last = [year, month, day]
  need(!mark || aside || lead, id + ' has a strange last column')
  if (lead) {
    need(!leads.has(mapOf(year)), `the map of ${id} has two leads`)
    leads.add(mapOf(year))
  }
  if (!aside) told.set(mapOf(year), (told.get(mapOf(year)) ?? 0) + 1)
  // The honorific of the Prophet does not count.
  need(title.replace(' (Pbuh)', '').length <= 44, id + ' has a long title')
  // The order game asks when it was.
  need(!/\d{4}/.test(title), id + ' gives its year away')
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
    ...(about && { about: true }),
    ...(month && { day: day ? [month, day] : [month] }),
    title,
    place,
    at,
    of: societies,
    ...(art && { art }),
    ...(aside && { aside }),
    ...(lead && { lead }),
  })
  text[id] = { what, why, refs: sources }
}
for (const [y, n] of told)
  need(n <= 4, `the map of ${y} tells ${n} events. Four is the most`)
for (const m of index)
  need(told.has(mapOf(m.year)), `the map of ${m.id} tells nothing`)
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
  // The honorific never stands alone on a line.
  const s = JSON.stringify(v).replaceAll(' (Pbuh)', '\u00a0(Pbuh)') + '\n'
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
  `${index.length} turning points, ${index.filter((m) => m.day?.[1]).length} to the day, ${[...told.values()].reduce((a, b) => a + b)} told while history plays, ${used.size} with a picture, ${tours.length} tours`,
)
