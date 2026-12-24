// The texts that the search reads: civilizations, events, stops of tours and
// pictures, as they stand in their own files. It loads when the search opens.
// Usage: node scripts/texts.mjs [--check]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const read = (file) => JSON.parse(readFileSync(file, 'utf8')),
  file = 'public/library/texts.json',
  // The titles that visitors see.
  headlines = read('src/time/headlines.json'),
  titles = new Map(
    read('src/studies/events.json').flatMap((e) =>
      e.views.map((v) => [
        v.entity + e.year + v.title,
        headlines[e.id] ?? e.title,
      ]),
    ),
  ),
  known = new Set(read('src/library/profiles.json').map((p) => p.id))
const people = readdirSync('public/library')
    .filter((f) => known.has(f.slice(0, -5)))
    .map((f) => read('public/library/' + f))
    .map((p) => [
      p.id,
      [
        ...p.events.map((e) => {
          const { year } = e.date,
            title = titles.get(p.id + year + e.title)
          if (!title) throw Error(`${p.id} has an unknown event, ${e.title}`)
          return title + ': ' + e.text
        }),
        p.overview,
        p.origins,
        p.development,
        p.legacy,
        p.places,
      ].join('\n'),
    ])
    .sort(([a], [b]) => (a < b ? -1 : 1)),
  events = Object.entries(read('src/time/moment-text.json')).map(
    ([id, { what, why }]) => [id, what + '\n' + why],
  ),
  stops = read('src/discover/stops.json').map((s) => [
    s.id,
    s.title,
    s.location,
    s.date,
    s.text,
  ]),
  pictures = read('public/visual/index.json').map((w) => [
    w.id,
    w.title,
    w.location,
    // Some pictures say in words what they show. Only a date is of use here.
    [w.depicted, w.date]
      .map((d) => d?.replace(/^Object period · /, ''))
      .reverse()
      .find((d) => /\d/.test(d)) ?? '',
  ]),
  made = JSON.stringify({ people, events, stops, pictures }) + '\n'
if (people.length !== known.size) throw Error('A civilization has no text')
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== made)
    throw Error(file + ' is out of date. Run node scripts/texts.mjs')
} else writeFileSync(file, made)
console.log(
  `Search reads ${people.length} civilizations, ${events.length} events, ${stops.length} stops and ${pictures.length} pictures`,
)
