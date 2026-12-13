// Offline style compilation. Inputs and reproduction instructions in DATA_ARCHITECTURE.md
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
const base = process.argv[2]
const shp = readFileSync(base + '/ne_50m_land.shp')
const width = 5400,
  height = 2700
const i = (p) => shp.readInt32LE(p)
let path = ''
for (let pos = 100; pos < shp.length;) {
  const p = pos + 8
  if (i(p) !== 5) throw Error('Expected polygons')
  const parts = i(p + 36),
    n = i(p + 40)
  let next = 0,
    k = 0
  for (let j = 0; j < n; j++) {
    const offset = p + 44 + 4 * parts + 16 * j
    const x = 15 * (180 + shp.readDoubleLE(offset)),
      y = 15 * (90 - shp.readDoubleLE(offset + 8))
    if (j === next) {
      path += (j ? 'Z' : '') + 'M'
      k++
      next = k < parts ? i(p + 44 + k * 4) : n
    }
    path += x.toFixed(1) + ' ' + y.toFixed(1) + ' '
  }
  path += 'Z'
  pos = p + 2 * shp.readInt32BE(pos + 4)
}
const mask = await sharp(
  Buffer.from(
    `<svg width="${width}" height="${height}"><path d="${path}" fill="white" fill-rule="evenodd"/></svg>`,
  ),
)
  .extractChannel('alpha')
  .raw()
  .toBuffer()
const blur = (sigma) =>
  sharp(mask, { raw: { width, height, channels: 1 } })
    .blur(sigma)
    .greyscale()
    .raw()
    .toBuffer()
const near = await blur(1.9),
  far = await blur(22)
const raw = { width, height, channels: 3 }
const data = await sharp(base + '/HYP_LR_SR_W.tif')
  .resize(width)
  .sharpen({ sigma: 1.6, m1: 1.3, m2: 2.3 })
  .raw()
  .toBuffer()
let seed = 92
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
const noise = async (step) =>
  sharp(
    Buffer.from(
      Array.from(
        { length: (width * height) / (step * step) },
        () => 128 + 230 * rand(),
      ),
    ),
    { raw: { width: width / step, height: height / step, channels: 1 } },
  )
    .resize(width)
    .greyscale()
    .raw()
    .toBuffer()
const cloud = await noise(60),
  wash = await noise(12)
const clamp = (x) => Math.max(0, Math.min(255, x))
for (let j = 0; j < mask.length; j++) {
  const k = 3 * j,
    r = data[k],
    g = data[k + 1],
    b = data[k + 2],
    land = mask[j] / 255
  const line = 95 * (1 - Math.abs(near[j] / 127.5 - 1))
  const paper =
    (cloud[j] - 128) * 0.085 + (wash[j] - 128) * 0.06 + 26 * rand() - line
  const depth = (b - 201) * 0.53 + far[j] / 6
  const green = Math.max(0, g - r)
  const relief = (g - 175) * 1.48
  const ground = [
    196 + relief + (r - g) * 1.16,
    177 + relief + green * 0.3,
    132 + relief + (b - g) * 0.7 + green * 0.03,
  ]
  const water = [150 + depth * 1.52, 187 + depth * 0.94, 190 + depth * 0.62]
  for (let c = 0; c < 3; c++)
    data[k + c] = clamp(paper + ground[c] * land + water[c] * (1 - land))
}
await sharp(data, { raw }).webp({ quality: 85 }).toFile('public/relief-hd.webp')
await sharp('public/relief-hd.webp')
  .resize(2160)
  .webp({ quality: 87 })
  .toFile('public/earth.webp')
await sharp(data, { raw }).resize(1080).webp().toFile('public/overview.webp')
await sharp(
  Buffer.from(Array.from({ length: 256 ** 2 }, () => 128 + rand() * 225)),
  { raw: { width: 256, height: 256, channels: 1 } },
)
  .webp({ quality: 72 })
  .toFile('public/grain.webp')
