import { chromium } from '@playwright/test'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
for (const width of [1440, 390]) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
  })
  await page.goto('http://localhost:' + process.argv[2], {
    waitUntil: 'networkidle',
  })
  console.log(
    width,
    await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      return {
        bytes: resources.reduce((n, r) => n + r.encodedBodySize, 0),
        maps: resources
          .filter((r) => r.name.endsWith('.webp'))
          .map((r) => [r.name.split('/').pop(), r.encodedBodySize]),
        paint: performance.getEntriesByName('first-contentful-paint')[0]
          ?.startTime,
      }
    }),
  )
}
await browser.close()
