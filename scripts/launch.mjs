// The picture beside a shared link. Build the app and run
// `npx vite preview --port 4173` first.
// Usage: node scripts/launch.mjs [--check]
import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'

const file = 'public/card.jpg',
  size = [1200, 630]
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
  // The front page itself, without what can only be used on it. Some sites
  // cut the picture to the square in its middle, so the name must fit there.
  await page.addStyleTag({
    content: `.top, .lead .solid { display: none !important }
      .banner { font-size: 65px !important; top: 92px !important }`,
  })
  await page.waitForTimeout(9000)
  const name = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.banner i')].map((i) =>
      i.getBoundingClientRect(),
    )
    return {
      left: Math.min(...all.map((r) => r.left)),
      right: Math.max(...all.map((r) => r.right)),
    }
  })
  const edge = (size[0] - size[1]) / 2 + 20
  if (name.left < edge || name.right > size[0] - edge)
    throw new Error('The name does not fit in the middle square')
  await sharp(await page.screenshot())
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(file)
  await browser.close()
}
const [width, height] = size,
  faults = []
if (!existsSync(file)) faults.push(file + ' is missing')
else {
  const m = await sharp(file).metadata()
  if (m.width !== width || m.height !== height)
    faults.push(
      `${file} is ${m.width} by ${m.height}, not ${width} by ${height}`,
    )
}
if (!readFileSync('index.html', 'utf8').includes('/card.jpg'))
  faults.push(file + ' is not used')
if (faults.length) {
  console.error(faults.join('\n'))
  process.exit(1)
}
console.log('The preview picture is in place')
