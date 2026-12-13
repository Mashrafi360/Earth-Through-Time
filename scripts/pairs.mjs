import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
const pairs = JSON.parse(readFileSync('research/pairs.json'))
const dir = process.argv[2] || '/tmp/pair-input'
mkdirSync(dir, { recursive: true })
mkdirSync('public/pairs', { recursive: true })
for (const pair of pairs)
  for (const a of pair.images) {
    const f = dir + '/' + a.id + '.jpg'
    if (!existsSync(f))
      execFileSync('curl', ['-fsSL', '--remove-on-error', a.download, '-o', f])
    const b = readFileSync(f)
    if (createHash('sha256').update(b).digest('hex') !== a.sha256)
      throw Error('Review changed source ' + a.id)
    await sharp(b)
      .rotate()
      .resize({ width: 1120, withoutEnlargement: true })
      .webp({ quality: 87 })
      .toFile('public/pairs/' + a.id + '.webp')
  }
writeFileSync(
  'public/pairs/NOTICE.txt',
  'See research/pairs.json for individual image terms, creators and source links. NASA Earth Observatory imagery for factual editorial use only. No endorsement. Resized and converted to WebP. Tower Bridge at Dawn by Fuzzypiggy remains CC BY-SA 3.0. Grand Central Terminal in 1985, Metropolitan Transportation Authority (MTA Archive), CC BY 2.0. Grand Central Terminal Panorama by Mholanzi, CC BY-SA 4.0. WebP adaptations retain these licenses. Keep all credits with reproductions.\n\nParis foundations by Pierre Petit, 1887, public domain. Daytime tower by Benh LIEU SONG (2009), cropped source, resized WebP under CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/. See research/pairs.json for file links.\n',
)
