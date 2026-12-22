// The objects beside the globe: which stand at which date, and their cut-outs.
// The list is written by hand in research/finds.txt.
// Usage: node scripts/finds.mjs [--check]
//        node scripts/finds.mjs <folder of new cut-outs named by archive id, .png>
// The cut-outs were made from the archive's own pictures with the open
// background remover rembg (model isnet-general-use). Where it left something
// out or in, the outline was corrected by hand. Each was compared with its picture.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
import { MODERN, timeline } from '../src/dates.ts'
import { when } from '../src/gallery/when.ts'
const file = 'src/world/finds.json',
  dir = 'public/finds/',
  check = process.argv.includes('--check'),
  from = process.argv.slice(2).find((a) => !a.startsWith('--')),
  // How far from a date an object may have been made and still stand there.
  reach = (y) =>
    y === 2026
      ? 16
      : y < -1400
        ? 500
        : y < -900
          ? 250
          : y < 1000
            ? 125
            : y < 1700
              ? 75
              : y < 1900
                ? 35
                : 25,
  // Which way the globe turns when an object is opened. It faces the country or
  // region the museum names. Nothing is marked there, so no spot is claimed.
  facing = `
Mossuril 40 -15|Senegal -15 14|Rio de Janeiro -43 -23|Los Angeles -118 34
California -120 36|New York -74 41|Washington -77 39|Menlo Park -74 41
Pittsburgh -80 40|Ohio -84 40|Michigan -84 42|Massachusetts -71 42|Indiana -86 40|United States -92 39|Haiti -72 19|Paris 2 48
Berlin 13 52|France 2 47|Cologne 7 51|Austria 15 48|St. Petersburg 30 58
Constantinople 29 40|Iznik 30 40|Aegean 25 37|Greece 23 38|Italy 12 42
Syria 38 35|Egypt 31 27|Iraq 44 33|Parthian 50 34|Iran 52 33|Pakistan 67 30
South India 79 11|India 80 25|Cambodia 105 13|Borobudur 110 -7|Java 111 -7
Korea 127 37|Japan 138 36|China 110 34|Chichén Itzá -89 20|Mesoamerica -90 20
Campeche -90 19|Maya -90 18|Mexico -99 19|Peru -75 -13|Rapa Nui -109 -27
New Zealand 174 -40|Austral -148 -24|Papua New Guinea 143 -5
Tunisia 10 36|Yemen 44 15|Congo 27 3|Nigeria 6 7|Ghana -1 7|Mali -7 13|West Africa 0 9
Germany 10 51|Netherlands 5 52|Hungary 19 47|Norway 10 60|Scotland -5 57
England -1 52|Europe 10 50`
    .trim()
    .split(/[\n|]/)
    .map((l) => /^(.+?) (-?\d+) (-?\d+)$/.exec(l).slice(1)),
  works = new Map(
    JSON.parse(
      gunzipSync(readFileSync('public/visual/index.bin')).toString(),
    ).map((w) => [w.id, w]),
  ),
  lines = readFileSync('research/finds.txt', 'utf8')
    .split('\n')
    .filter((l) => l && l[0] !== '#'),
  items = new Map(),
  dates = {},
  opening = []
for (const l of lines) {
  if (l.startsWith('Opening: ')) {
    const [y, name, place, spot, side, air] = l
        .slice(9)
        .split('|')
        .map((s) => s.trim()),
      f = items.get(name),
      [lon, lat] = spot.split(' ').map(Number)
    if (!f || !dates[y]?.includes(f.id))
      throw Error(`${name} does not stand at ${y}`)
    if (!f.place.toLowerCase().includes(place.toLowerCase()))
      throw Error(`The archive does not say ${place} for ${name}`)
    if (
      Math.abs(lat) > 80 ||
      Math.abs(lon) > 180 ||
      !/^(left|right)$/.test(side)
    )
      throw Error('Check where the opening shows ' + name)
    f.large = true
    opening.push([
      +y,
      f.id,
      place,
      lon,
      lat,
      side === 'left' ? -1 : 1,
      air ? 1 : 0,
    ])
    continue
  }
  const row = /^(-?\d+|Today): (.+)$/.exec(l)
  if (!row) {
    const [id, name, to] = l.split('|').map((s) => s.trim()),
      w = works.get(id)
    if (!w) throw Error('Not in the archive: ' + id)
    // Never a licence that forbids changes or asks for the same licence on the result.
    if (!/^(CC0|Public domain.*|CC BY [234]\.0)$/i.test(w.license))
      throw Error('May not be cut out: ' + id + ', ' + w.license)
    const a = when(w.date),
      b = to ? Number(to) : a
    if (a === undefined || !(b >= a)) throw Error('Check the years of ' + id)
    if (items.has(name)) throw Error('Two objects are called ' + name)
    // Later additions to an object, and the year of its photograph, are told in
    // the gallery.
    const date = w.date
        .split(/;|, photographed /)[0]
        .replace('– ', '–')
        .replace(/^c\. /, 'about '),
      // Where it was made or found, not where it is kept now.
      place = w.location.split(/\. (?:Now|Shown|Photographed) /)[0],
      face = facing.find(([name]) => place.includes(name))
    if (!face) throw Error('Where is ' + w.location + '?')
    items.set(name, {
      id,
      name,
      date: date[0].toUpperCase() + date.slice(1),
      face: face.slice(1).map(Number),
      place,
      a,
      b,
    })
    continue
  }
  const y = row[1] === 'Today' ? MODERN : Number(row[1]),
    year = y === MODERN ? 2026 : y,
    names = row[2].split(',').map((s) => s.trim())
  if (names.length > 5 || new Set(names).size < names.length)
    throw Error('Check the objects of ' + row[1])
  dates[y] = names.map((n) => {
    const f = items.get(n)
    if (!f) throw Error('No object called ' + n)
    const off = Math.max(f.a - year, year - f.b, 0)
    if (off > reach(year))
      throw Error(`${n} was made ${off} years away from ${row[1]}`)
    f.used = true
    return f.id
  })
}
for (const y of [...timeline, MODERN])
  if (!dates[y]) throw Error('No objects for ' + y)
for (const f of items.values()) if (!f.used) throw Error('Unused: ' + f.name)
const list = [...items.values()],
  big = dir + 'large/',
  // Files that no object on the list asks for.
  stray = (at, wanted) => {
    const keep = new Set(wanted.map((f) => f.id + '.webp'))
    return readdirSync(at, { withFileTypes: true })
      .filter((f) => f.isFile() && !keep.has(f.name))
      .map((f) => at + f.name)
  },
  strays = () => [
    ...stray(dir, list),
    ...stray(
      big,
      list.filter((f) => f.large),
    ),
  ]
if (from) {
  mkdirSync(big, { recursive: true })
  for (const f of strays()) rmSync(f)
  for (const f of list) {
    if (!existsSync(from + '/' + f.id + '.png')) continue
    // Faint leftovers of the background go, and the object fills its frame.
    const { data, info } = await sharp(from + '/' + f.id + '.png')
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true }),
      { width: w, height: h } = info
    let x0 = w,
      y0 = h,
      x1 = 0,
      y1 = 0
    for (let i = 0; i < w * h; i++) {
      const a = data[i * 4 + 3],
        v = a < 90 ? 0 : Math.min(255, ((a - 90) / 130) * 255)
      data[i * 4 + 3] = v
      if (v > 60) {
        const x = i % w,
          y = (i / w) | 0
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
    }
    for (const [to, size] of [[dir, 420], ...(f.large ? [[big, 860]] : [])])
      await sharp(data, { raw: { width: w, height: h, channels: 4 } })
        .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
        .resize({
          width: size,
          height: size,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80, alphaQuality: 85, effort: 6 })
        .toFile(to + f.id + '.webp')
  }
}
let bytes = 0
const things = {}
for (const f of list) {
  const path = dir + f.id + '.webp'
  if (!existsSync(path)) throw Error('No cut-out for ' + f.id)
  const { width, height, hasAlpha } = await sharp(path).metadata()
  if (!hasAlpha) throw Error('Not cut out: ' + f.id)
  bytes += statSync(path).size
  things[f.id] = [f.name, f.date, width, height, ...f.face]
  if (f.large && !existsSync(big + f.id + '.webp'))
    throw Error('No large cut-out for ' + f.id)
}
const extra = strays()
if (extra.length) throw Error('Not on the list: ' + extra)
const text = JSON.stringify({ things, dates, opening }) + '\n'
if (check) {
  if (readFileSync(file, 'utf8') !== text)
    throw Error('Run node scripts/finds.mjs')
} else writeFileSync(file, text)
console.log(
  list.length,
  'objects over',
  Object.keys(dates).length,
  'dates,',
  Math.round(bytes / 1024),
  'KB of cut-outs',
)
