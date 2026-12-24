// What others show of the atlas: the picture beside a shared link and the icon
// on a phone. Build the app and run `npx vite preview --port 4173` first.
// Usage: node scripts/launch.mjs [--check]
import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'

const sizes = {
  'card.jpg': [1200, 630],
  'apple-touch-icon.png': [180, 180],
  'icon-192.png': [192, 192],
  'icon-512.png': [512, 512],
}
if (!process.argv.includes('--check')) {
  const { chromium } = await import('@playwright/test')
  const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    }),
    page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto('http://localhost:4173/')
  // The front page itself, without what can only be used on it.
  await page.addStyleTag({
    content: '.top, .lead .solid { display: none !important }',
  })
  await page.waitForTimeout(9000)
  await sharp(await page.screenshot())
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile('public/card.jpg')
  await browser.close()
  const mark = readFileSync('public/favicon.svg')
  for (const [file, [size]] of Object.entries(sizes).slice(1)) {
    // Phones cut the corners, or a circle. The mark keeps clear of both.
    const inner = Math.round(size * 0.72)
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 3,
        background: '#101b33',
      },
    })
      .composite([
        {
          input: await sharp(mark, { density: 900 })
            .resize(inner, inner)
            .png()
            .toBuffer(),
        },
      ])
      .png({ compressionLevel: 9 })
      .toFile('public/' + file)
  }
}
const faults = [],
  page = readFileSync('index.html', 'utf8'),
  manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))
for (const [file, [w, h]] of Object.entries(sizes)) {
  if (!existsSync('public/' + file)) {
    faults.push(file + ' is missing')
    continue
  }
  const m = await sharp('public/' + file).metadata()
  if (m.width !== w || m.height !== h)
    faults.push(`${file} is ${m.width} by ${m.height}, not ${w} by ${h}`)
  if (
    !page.includes('/' + file) &&
    !manifest.icons.some((i) => i.src === '/' + file)
  )
    faults.push(file + ' is not used')
}
if (faults.length) {
  console.error(faults.join('\n'))
  process.exit(1)
}
console.log('The preview picture and three icons are in place')
