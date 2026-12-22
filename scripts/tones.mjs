// The strongest colour in each catalogued picture, for ordering the gallery.
// Usage: node scripts/tones.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
const works = JSON.parse(gunzipSync(readFileSync('public/visual/index.bin'))),
  path = 'src/gallery/tones.json'
const linear = (v) =>
  (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
function lab([r, g, b]) {
  ;[r, g, b] = [r, g, b].map(linear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
const out = {}
if (process.argv.includes('--check')) {
  const saved = JSON.parse(readFileSync(path))
  if (
    works.some((w) => !/^[\d.]+,[\d.]+,\d+$/.test(saved[w.id]?.join() ?? '')) ||
    Object.keys(saved).length !== works.length
  )
    throw Error('Gallery tones are out of date')
  console.log('Gallery tones cover ' + works.length + ' works')
} else {
  for (const w of works) {
    const { data, info } = await sharp('public/visual/' + w.variants[0].file)
        .resize(56, 56, { fit: 'inside' })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true }),
      bins = Array.from({ length: 24 }, () => [0, 0, 0, 0])
    let light = 0,
      plain = 0
    const n = info.width * info.height
    for (let i = 0; i < n; i++) {
      const [L, a, b] = lab([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]),
        c = Math.hypot(a, b),
        h = (Math.atan2(b, a) / Math.PI / 2 + 1) % 1
      light += L
      if (c < 0.03) plain++
      const bin = bins[Math.floor(h * 24) % 24]
      bin[0] += c * c
      bin[1] += a * c
      bin[2] += b * c
      bin[3] += L * c * c
    }
    const top = bins.reduce((a, b) => (b[0] > a[0] ? b : a)),
      total = bins.reduce((s, b) => s + b[0], 0),
      chroma = Math.sqrt(total / n),
      hue = Math.round(
        ((Math.atan2(top[2], top[1]) / Math.PI / 2 + 1) % 1) * 360,
      )
    // Lightness, colourfulness and hue of the picture as a whole.
    out[w.id] = [
      +(light / n).toFixed(2),
      +(plain / n > 0.93 ? chroma / 3 : chroma).toFixed(3),
      hue,
    ]
  }
  writeFileSync(path, JSON.stringify(out) + '\n')
  console.log(Object.keys(out).length, 'works')
}
