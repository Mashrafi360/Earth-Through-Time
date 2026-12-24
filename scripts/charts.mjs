// A relief map for the cover of each guided tour, with the places of its stops.
// The relief, the coasts and the rivers come from the planet's own textures and are
// modern. The stops come from the tours themselves.
// Usage: node scripts/charts.mjs [--check] [--only=id,id]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { draw, flat, lens } from './relief.mjs'

const W = 960,
  H = 540,
  out = 'public/tours',
  file = 'src/explore/charts.json',
  read = (f) => JSON.parse(readFileSync(f, 'utf8')),
  moments = new Map(read('src/time/moments.json').map((m) => [m.id, m])),
  tours = read('src/time/tours.json')
// How each tour looks at the Earth: the middle of its view, a turn of the page in
// degrees and the free room around the outer stops. All of it chosen by eye.
const views = {
  big: { flat: 28, room: 0.1 },
  cities: { at: [30, 38], room: 0.13 },
  rome: { at: [20, 39], room: 0.16 },
  oceans: { flat: 38, room: 0.1 },
  revolutions: { at: [10, 32], room: 0.1 },
  wars: { at: [0, 60], room: 0.1 },
  coldwar: { at: [0, 86], turn: -10, room: 0.1 },
  freedom: { at: [5, 15], room: 0.1 },
  words: { at: [60, 40], room: 0.13 },
  science: { at: [-30, 52], room: 0.12 },
  ideas: { at: [62, 38], room: 0.12 },
  rights: { flat: 50, room: 0.1 },
  africa: { at: [10, 14], room: 0.1 },
  americas: { at: [-78, 20], room: 0.1 },
  china: { at: [113, 34], room: 0.2 },
  southasia: { at: [79, 24], room: 0.18 },
  asia: { at: [70, 34], room: 0.13 },
}
// The scale and the shift that put every stop on the page.
function frame(t) {
  const view = views[t.id],
    eye = view.flat === undefined ? lens(view) : flat(view.flat),
    spots = t.ids.map((id) => eye.to(moments.get(id).at)),
    xs = spots.map((p) => p[0]),
    ys = spots.map((p) => p[1]),
    room = view.room * H,
    // A small region keeps some land around it.
    k = Math.min(
      (W - 2 * room) / (Math.max(...xs) - Math.min(...xs)),
      (H - 2 * room) / (Math.max(...ys) - Math.min(...ys)),
      view.most ?? Infinity,
    ),
    x = W / 2 - (k * (Math.max(...xs) + Math.min(...xs))) / 2,
    middle = H / 2 - (k * (Math.max(...ys) + Math.min(...ys))) / 2,
    // The whole world reaches the upper edge of the page.
    y = view.flat === undefined ? middle : Math.min(middle, k * 1.13)
  return {
    eye,
    k,
    x,
    y,
    spots: spots.map((p) => [
      Math.round(p[0] * k + x),
      Math.round(p[1] * k + y),
    ]),
  }
}
const frames = new Map(tours.map((t) => [t.id, frame(t)])),
  text =
    JSON.stringify(
      Object.fromEntries([...frames].map(([id, f]) => [id, f.spots])),
    ) + '\n'
if (process.argv.includes('--check')) {
  const lost = tours.filter((t) => !existsSync(`${out}/${t.id}.webp`))
  if (lost.length || readFileSync(file, 'utf8') !== text) {
    console.error('The tour maps are out of date. Run node scripts/charts.mjs')
    process.exit(1)
  }
  console.log(`${tours.length} tour maps match the stops of their tours`)
  process.exit()
}
mkdirSync(out, { recursive: true })
const only = process.argv
  .find((a) => a.startsWith('--only='))
  ?.slice(7)
  .split(',')
for (const [id, f] of frames)
  if (!only || only.includes(id))
    await draw({ ...f, W, H }, `${out}/${id}.webp`)
writeFileSync(file, text)
