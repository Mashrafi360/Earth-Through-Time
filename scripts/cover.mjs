// Share of the world's land that each survey gives an outline to.
// Antarctica is left out. Overlapping units count once.
// Usage: node scripts/cover.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { entry } from '../src/data/political.ts'
import { timeline } from '../src/dates.ts'
const packs = JSON.parse(readFileSync('src/library/maps.json')),
  STEP = 0.5,
  W = 360 / STEP,
  H = 150 / STEP
const load = (file) => JSON.parse(gunzipSync(readFileSync(file))).rows
// Fill a grid of cell centres row by row with the even-odd rule.
function grid(rows, skip = () => false) {
  const cells = new Uint8Array(W * H)
  for (const r of rows) {
    if (skip(r)) continue
    for (const polygon of r.polygons)
      for (let j = 0; j < H; j++) {
        const lat = -60 + (j + 0.5) * STEP,
          cuts = []
        for (const ring of polygon)
          for (let i = 1; i < ring.length; i++) {
            const [ax, ay] = ring[i - 1],
              [bx, by] = ring[i]
            if (ay > lat !== by > lat)
              cuts.push(ax + ((lat - ay) / (by - ay)) * (bx - ax))
          }
        cuts.sort((a, b) => a - b)
        for (let k = 0; k + 1 < cuts.length; k += 2) {
          const from = Math.ceil((cuts[k] + 180) / STEP - 0.5),
            to = Math.floor((cuts[k + 1] + 180) / STEP - 0.5)
          for (let i = Math.max(0, from); i <= Math.min(W - 1, to); i++)
            cells[j * W + i] = 1
        }
      }
  }
  return cells
}
const modern = packs.find((m) => m.id === 'modern'),
  land = grid(load('public/maps/' + modern.file), (r) => r.key === 'ATA'),
  weigh = (cells) => {
    let n = 0
    for (let j = 0; j < H; j++) {
      const w = Math.cos(((-60 + (j + 0.5) * STEP) * Math.PI) / 180)
      for (let i = 0; i < W; i++)
        if (cells[j * W + i] && land[j * W + i]) n += w
    }
    return n
  },
  whole = weigh(land),
  out = timeline.map((year) => {
    const pack = packs.find((m) =>
        ['clio-', 'awmc-', 'europe-'].some((p) => m.id === p + year),
      ),
      rows = load(
        pack
          ? 'public/maps/' + pack.file
          : 'public/history/' + entry(year).file,
      )
    return [
      year,
      rows.length,
      Math.round((weigh(grid(rows)) / whole) * 1000) / 10,
    ]
  }),
  text = JSON.stringify(out) + '\n',
  file = 'src/about/cover.json'
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) {
    console.error(file + ' is out of date. Run node scripts/cover.mjs')
    process.exit(1)
  }
  console.log('Coverage figures match the maps')
} else {
  writeFileSync(file, text)
  console.log(text)
}
