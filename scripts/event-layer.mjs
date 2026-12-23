// The events that the map tools can show, taken from the records of their
// societies. The other layers come from scripts/layers.py.
import { createHash } from 'node:crypto'
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
const read = (f) => JSON.parse(readFileSync(f)),
  keys = read('src/layers/keys.json'),
  pins = read('research/layers.json'),
  cities = read('public/library/cities.json'),
  shared = read('src/studies/events.json'),
  headlines = read('src/time/headlines.json'),
  old = 'public/layers/' + keys.packs.events.file
const rows = [
  [330, 'istanbul', 'byzantine'],
  [1204, 'istanbul', 'byzantine'],
  [1324, 'cairo', 'mali'],
  [1453, 'istanbul', 'ottoman'],
  [1521, 'mexico-city', 'aztec'],
  [1644, 'beijing', 'qing'],
].map(([year, city, entity]) => {
  const record = read(`public/library/${entity}.json`),
    event = record.events.find((e) => e.date.year === year),
    { id } = shared.find(
      (e) => e.year === year && e.views.some((v) => v.entity === entity),
    ),
    spot = cities[city].find((c) => c.year === 0)
  return {
    id: year + '-' + city,
    title: headlines[id],
    detail: event.text,
    p: spot.point,
    year,
    entity,
    credit: spot.note,
    url: record.sources[event.refs[0]],
  }
})
const text = JSON.stringify(rows)
if (gunzipSync(readFileSync(old)).toString() !== text) {
  if (process.argv.includes('--check')) {
    console.error(old + ' is out of date. Run node scripts/event-layer.mjs')
    process.exit(1)
  }
  const raw = gzipSync(text),
    sha256 = createHash('sha256').update(raw).digest('hex'),
    file = `events-${sha256.slice(0, 10)}.bin`
  writeFileSync('public/layers/' + file, raw)
  unlinkSync(old)
  for (const [f, v] of [
    ['src/layers/keys.json', keys],
    ['research/layers.json', pins],
  ]) {
    Object.assign(v.packs.events, { file, sha256, bytes: raw.length })
    writeFileSync(f, JSON.stringify(v))
  }
}
console.log(rows.length + ' events on the map agree with their records')
