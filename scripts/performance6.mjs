import { chromium, webkit, firefox } from '@playwright/test'
import assert from 'node:assert/strict'
const [engine = 'chromium', port = '4186', version = '6'] =
  process.argv.slice(2)
const browser = await { chromium, webkit, firefox }[engine].launch(
  engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
console.log(engine, browser.version(), 'phase', version)
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    })
    p.setDefaultTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const root = 'http://localhost:' + port
    await p.goto(root, { waitUntil: 'networkidle' })
    const results = await p.evaluate(() => ({
      width: innerWidth,
      FCP:
        Math.round(
          performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        ) || null,
      initialBytes: performance
        .getEntriesByType('resource')
        .reduce((n, r) => n + r.encodedBodySize, 0),
      heap: performance.memory?.usedJSHeapSize,
      visuals: performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/visual/')).length,
    }))
    assert.equal(results.visuals, 0)
    async function time(k, fn) {
      const t = performance.now()
      await fn()
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      )
      results[k] = Math.round(performance.now() - t)
    }
    const click = (l) => l.evaluate((e) => e.click())
    const go = (hash) => p.evaluate((v) => (location.hash = v), hash)
    async function decoded(selector) {
      await p.locator(selector).first().waitFor()
      await p
        .locator(selector)
        .first()
        .evaluate((i) => i.decode())
    }
    await time('politicalMs', async () => {
      await click(p.locator('.switchMap'))
      await p.waitForSelector('canvas')
    })
    await time('panMs', () => p.locator('.viewport').press('ArrowRight'))
    await time('zoomMs', () => click(p.getByTitle('Zoom in')))
    await time('profileTextMs', async () => {
      await go('/profile/ottoman')
      await p.locator('.spread h1').waitFor()
    })
    if (['6', '7', '8', '9', '10'].includes(version)) {
      await time('profileArtExtraMs', () => decoded('.piece.profile img'))
      await go('')
      await p.waitForLoadState('networkidle')
      await p.reload({ waitUntil: 'networkidle' })
      await time('galleryMs', async () => {
        await click(p.getByRole('link', { name: 'Library', exact: true }))
        await click(p.getByRole('link', { name: 'Visual archive', exact: true }))
        await decoded('.plates img')
      })
      await p.waitForLoadState('networkidle')
      results.gallery = await p.evaluate(() => {
        const r = performance
          .getEntriesByType('resource')
          .filter((x) => x.name.includes('/visual/'))
        return {
          requests: r.length,
          bytes: r.reduce((n, x) => n + x.encodedBodySize, 0),
        }
      })
      await time('viewerMs', async () => {
        await click(p.locator('.plateItem').nth(1))
        await decoded('.mount img')
      })
      await p.keyboard.press('ArrowRight')
      await decoded('.mount img')
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('.lightbox').count(), 0)
    }
    assert.deepEqual(errors, [])
    console.log(JSON.stringify(results))
    await p.close()
  }
} finally {
  await browser.close()
}
