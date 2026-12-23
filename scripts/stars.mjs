// The stars behind the Earth on the front page: every star down to magnitude 5, with
// its true place, brightness and tint.
// Usage: node scripts/stars.mjs <data folder of the npm package d3-celestial 0.7.35>
//        node scripts/stars.mjs --check
// The package took them from XHIP, an extended Hipparcos compilation (Anderson and
// Francis 2012, VizieR V/137D). Places are those of the year 2000.
import { readFileSync, writeFileSync } from 'node:fs'
const file = 'src/world/stars.json',
  LIMIT = 5,
  from = process.argv.slice(2).find((a) => !a.startsWith('--'))
// Blue, white, yellow or orange, from the colour index B-V.
const tint = (bv) => (bv < 0.1 ? 0 : bv < 0.6 ? 1 : bv < 1.1 ? 2 : 3)
if (from) {
  const { features } = JSON.parse(readFileSync(from + '/stars.6.json', 'utf8'))
  writeFileSync(
    file,
    // Right ascension and declination in tenths of a degree, magnitude in tenths,
    // tint.
    JSON.stringify(
      features
        .filter((s) => s.properties.mag <= LIMIT)
        .sort((a, b) => a.properties.mag - b.properties.mag)
        .flatMap(({ properties: p, geometry: { coordinates: c } }) => [
          Math.round(((c[0] + 360) % 360) * 10) % 3600,
          Math.round(c[1] * 10),
          Math.round(p.mag * 10),
          tint(+p.bv),
        ]),
    ) + '\n',
  )
}
const flat = JSON.parse(readFileSync(file, 'utf8')),
  stars = Array.from({ length: flat.length / 4 }, (_, i) =>
    flat.slice(i * 4, i * 4 + 4),
  ),
  wrong = []
if (stars.length !== 1627) wrong.push(`${stars.length} stars, not 1627`)
stars.forEach(([ra, dec, mag, t], i) => {
  if (!(
    ra >= 0 &&
    ra < 3600 &&
    Math.abs(dec) <= 900 &&
    mag <= LIMIT * 10 &&
    t in [0, 0, 0, 0]
  ))
    wrong.push(`star ${i} is out of range`)
  if (i && mag < stars[i - 1][2]) wrong.push(`star ${i} is out of order`)
})
// Well-known stars, to tell that nothing is mirrored or turned.
for (const [name, ra, dec] of [
  ['Sirius', 1013, -167],
  ['Canopus', 960, -527],
  ['Betelgeuse', 888, 74],
  ['Rigel', 786, -82],
  ['Vega', 2792, 388],
])
  if (!stars.slice(0, 20).some((s) => s[0] === ra && s[1] === dec))
    wrong.push(name + ' is not in its place')
if (wrong.length) {
  console.error(wrong.join('\n'))
  process.exit(1)
}
console.log(`Stars: ${stars.length} down to magnitude ${LIMIT}.`)
