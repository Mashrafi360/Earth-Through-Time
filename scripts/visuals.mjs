import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'
const records = JSON.parse(readFileSync('research/visuals.json'))
const cache = process.argv[2] || '/tmp/atlas-images'
mkdirSync(cache, { recursive: true })
mkdirSync('public/visual', { recursive: true })
const hash = (data) => createHash('sha256').update(data).digest('hex')
const existing = new Map(
  (existsSync('public/visual/index.json')
    ? JSON.parse(readFileSync('public/visual/index.json'))
    : []
  ).map((a) => [a.hash, a]),
)
for (const item of records) {
  const previous = existing.get(item.hash)
  if (
    process.argv.includes('--incremental') &&
    previous?.id === item.id &&
    previous.variants.every((v) => existsSync('public/visual/' + v.file))
  ) {
    Object.assign(item, {
      width: previous.width,
      height: previous.height,
      variants: previous.variants,
    })
    continue
  }
  const path = cache + '/' + item.id
  if (!existsSync(path))
    execFileSync('curl', [
      '-fsSL',
      '--max-time',
      '80',
      '--remove-on-error',
      item.download,
      '-o',
      path,
    ])
  const data = readFileSync(path)
  if (hash(data) !== item.hash)
    throw Error('Verify upstream edition ' + item.id)
  const { width, height } = await sharp(data).metadata()
  Object.assign(item, { width, height, variants: [] })
  for (const size of [360, 900, 1800]) {
    const { data: bytes, info } = await sharp(data)
      .rotate()
      .resize({
        width: size,
        height: Math.round(size * 1.4),
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: size === 360 ? 78 : 85 })
      .toBuffer({ resolveWithObject: true })
    if (item.variants.at(-1)?.w === info.width) break
    const file = item.id + '-' + hash(bytes).slice(0, 10) + '.webp'
    writeFileSync('public/visual/' + file, bytes)
    item.variants.push({
      file,
      w: info.width,
      h: info.height,
      bytes: bytes.length,
    })
  }
}
writeFileSync('public/visual/index.json', JSON.stringify(records))
writeFileSync(
  'public/visual/index.bin',
  gzipSync(JSON.stringify(records), { level: 9 }),
)
console.log(records.length, 'records optimized')
