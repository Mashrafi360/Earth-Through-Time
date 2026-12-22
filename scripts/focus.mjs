// Take out what research/focus.json lists, everywhere it is mentioned.
// Safe to run again. With --check nothing is written and leftovers are errors.
// Afterwards run: studies.mjs --write, library-audit.mjs --write, tones.mjs,
// shapes.mjs and tints.mjs.
// Usage: node scripts/focus.mjs [--check]
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
const check = process.argv.includes('--check'),
  text = (f) => readFileSync(f, 'utf8'),
  read = (f) => JSON.parse(text(f)),
  focus = read('research/focus.json'),
  gone = {
    society: new Set(Object.keys(focus.societies)),
    work: new Set(focus.works.ids),
    stop: new Set(focus.stops.ids),
    pair: new Set(focus.pairs.ids),
    metric: new Set(focus.metrics.ids),
  },
  left = []
// Write only what changed, in the layout the file already has.
function put(file, value) {
  const old = text(file),
    now =
      typeof value === 'string'
        ? value
        : JSON.stringify(value, null, /^[[{]\n( +)/.exec(old)?.[1].length) +
          (old.endsWith('\n') ? '\n' : '')
  if (now === old) return
  if (check) left.push(file)
  else writeFileSync(file, now)
}
function drop(file) {
  if (!existsSync(file)) return
  if (check) left.push(file)
  else rmSync(file)
}
const without = (o, set) =>
  Object.fromEntries(Object.entries(o).filter(([k]) => !set.has(k)))

// Societies
put(
  'src/library/profiles.json',
  read('src/library/profiles.json').filter((p) => !gone.society.has(p.id)),
)
for (const id of gone.society) drop(`public/library/${id}.json`)
for (const f of ['profiles', 'phase9-profiles', 'phase10-profiles', 'readings'])
  put(
    `research/${f}.txt`,
    text(`research/${f}.txt`)
      .split('\n')
      .filter((l) => !gone.society.has(l.split('|')[0]))
      .join('\n'),
  )
put(
  'research/clio-links.json',
  Object.fromEntries(
    Object.entries(read('research/clio-links.json')).filter(
      ([, id]) => !gone.society.has(id),
    ),
  ),
)
put(
  'src/story/sites.json',
  without(read('src/story/sites.json'), gone.society),
)
put(
  'src/time/headlines.json',
  Object.fromEntries(
    Object.entries(read('src/time/headlines.json')).filter(
      ([id]) => !gone.society.has(id.replace(/-+\d+$/, '')),
    ),
  ),
)

// Places. A site leaves with its society. A town keeps its record.
const cities = Object.fromEntries(
  Object.entries(read('public/library/cities.json'))
    .map(([id, rows]) => [
      id,
      rows
        .filter((r) => r.source !== 'site' || !gone.society.has(r.entity))
        .map((r) => {
          if (!gone.society.has(r.entity)) return r
          const { entity: _, ...rest } = r
          return rest
        }),
    ])
    .filter(([, rows]) => rows.length),
)
put('public/library/cities.json', cities)
put(
  'src/library/cities.json',
  read('src/library/cities.json').filter(([id]) => cities[id]),
)
const keys = read('src/layers/keys.json'),
  record = read('research/layers.json'),
  market = keys.packs.markets,
  stalls = JSON.parse(gunzipSync(readFileSync('public/layers/' + market.file)))
if (stalls.some((s) => gone.society.has(s.entity))) {
  if (check) left.push('public/layers/' + market.file)
  else {
    const data = gzipSync(
        JSON.stringify(
          stalls.map((s) => {
            if (!gone.society.has(s.entity)) return s
            const { entity: _, ...rest } = s
            return rest
          }),
        ),
        { level: 9 },
      ),
      sha256 = createHash('sha256').update(data).digest('hex'),
      next = {
        ...market,
        file: 'markets-' + sha256.slice(0, 10) + '.bin',
        sha256,
        bytes: data.length,
      }
    rmSync('public/layers/' + market.file)
    writeFileSync('public/layers/' + next.file, data)
    keys.packs.markets = record.packs.markets = next
  }
}

// Pictures
const works = read('research/visuals.json')
  .filter((w) => !gone.work.has(w.id))
  .map((w) => (w.id in focus.moved ? { ...w, entity: focus.moved[w.id] } : w))
put('research/visuals.json', works)
const index = read('public/visual/index.json')
for (const w of index)
  if (gone.work.has(w.id))
    for (const v of w.variants) drop('public/visual/' + v.file)
const shown = index
  .filter((w) => !gone.work.has(w.id))
  .map((w) => (w.id in focus.moved ? { ...w, entity: focus.moved[w.id] } : w))
if (JSON.stringify(shown) !== JSON.stringify(index)) {
  put('public/visual/index.json', shown)
  if (!check)
    writeFileSync(
      'public/visual/index.bin',
      gzipSync(JSON.stringify(shown), { level: 9 }),
    )
}
put(
  'src/gallery/tones.json',
  without(read('src/gallery/tones.json'), gone.work),
)
put(
  'src/compare/scenes.json',
  Object.fromEntries(
    Object.entries(read('src/compare/scenes.json'))
      .map(([id, l]) => [id, l.filter((w) => !gone.work.has(w))])
      .filter(([, l]) => l.length),
  ),
)

// Picture stories and photographs from the same spot
put(
  'src/discover/stops.json',
  read('src/discover/stops.json').filter((s) => !gone.stop.has(s.id)),
)
const pairs = read('research/pairs.json')
for (const p of pairs)
  if (gone.pair.has(p.id))
    for (const i of p.images) drop(`public/pairs/${i.id}.webp`)
put(
  'research/pairs.json',
  pairs.filter((p) => !gone.pair.has(p.id)),
)

// Figures
const metrics = read('src/studies/metrics.json')
for (const m of metrics)
  if (gone.metric.has(m.id)) drop('public/series/' + m.file)
put(
  'src/studies/metrics.json',
  metrics.filter((m) => !gone.metric.has(m.id)),
)
for (const f of ['research/indicators.json', 'src/studies/globalData.json'])
  put(f, without(read(f), gone.metric))
keys.cuts = without(keys.cuts, gone.metric)
record.observations = without(record.observations, gone.metric)
put('src/layers/keys.json', keys)
put('research/layers.json', record)
put(
  'src/layers/stops.json',
  without(read('src/layers/stops.json'), gone.metric),
)

if (left.length) {
  console.error('Still mentioned after the cut:\n' + left.join('\n'))
  process.exit(1)
}
console.log(
  `${gone.society.size} societies, ${gone.work.size} pictures, ${gone.stop.size} stops, ${gone.pair.size} photo pairs and ${gone.metric.size} figures ${check ? 'stay out' : 'taken out'}`,
)
