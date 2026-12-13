import { chromium, firefox, webkit } from '@playwright/test'
import { performance } from 'node:perf_hooks'
import { strict as assert } from 'node:assert'
const ff = process.argv.includes('--firefox')
const browser = process.argv.includes('--webkit')
  ? await webkit.launch()
  : ff
    ? await firefox.launch()
    : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const host = 'http://localhost:' + process.argv[2]
console.log(browser.browserType().name(), browser.version())
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(host, { waitUntil: 'networkidle' })
    const result = await p.evaluate(() => {
      const r = performance.getEntriesByType('resource')
      return {
        bytes: r.reduce((s, t) => s + t.encodedBodySize, 0),
        paint: performance.getEntriesByName('first-contentful-paint')[0]
          ?.startTime,
        initialLibraryRequests: r.filter((t) =>
          /\/(library|maps|history)\//.test(t.name),
        ).length,
        heap: performance.memory?.usedJSHeapSize,
      }
    })
    assert.equal(result.initialLibraryRequests, 0)
    const measure = async (action) => {
      const start = performance.now()
      await action()
      await p.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
      )
      return Math.round(performance.now() - start)
    }
    result.modernMs = await measure(async () => {
      await p.locator('.switchMap').evaluate((e) => e.click())
      await p.waitForSelector('canvas')
    })
    result.panMs = await measure(() =>
      p.locator('.viewport').press('ArrowRight'),
    )
    result.historicalMs = await measure(async () => {
      await p.getByLabel('Show 1914').evaluate((e) => e.click())
      await p.waitForFunction(() =>
        document.querySelector('.reference')?.textContent.includes('1914'),
      )
    })
    await p.getByTitle('Search places').click()
    result.searchMs = await measure(async () => {
      await p.locator('dialog input').fill('Ottoman')
      await p.waitForSelector('.result')
    })
    result.profileMs = await measure(async () => {
      await p
        .locator('.result')
        .first()
        .evaluate((e) => e.click())
      await p.waitForSelector('.reader h1')
    })
    assert.equal(await p.locator('.reader h1').textContent(), 'Ottoman Empire')
    await p.getByText('Return to map').click()
    await p.getByTitle('Map layers').click()
    await p.getByLabel('Cities & capitals').check()
    await p.getByTitle('Close layers').click()
    await p.waitForSelector('.marker')
    result.heapAfter = await p.evaluate(
      () => performance.memory?.usedJSHeapSize,
    )
    assert.deepEqual(errors, [])
    console.log(width, JSON.stringify(result))
    await p.close()
  }
} finally {
  await browser.close()
}
