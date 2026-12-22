import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const port of process.argv.slice(2)) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await p.goto('http://localhost:' + port, { waitUntil: 'networkidle' })
    const data = await p.evaluate(() => ({
      paint: performance
        .getEntriesByType('paint')
        .find((x) => x.name === 'first-contentful-paint')?.startTime,
      initial: performance
        .getEntriesByType('resource')
        .reduce((n, r) => n + r.encodedBodySize, 0),
      mapHeight: document.querySelector('main').clientHeight,
      heap: performance.memory.usedJSHeapSize,
    }))
    const time = async (k, fn) => {
      const start = performance.now()
      await fn()
      await p.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      )
      data[k] = Math.round(performance.now() - start)
    }
    assert.equal(
      await p.evaluate(
        () =>
          performance
            .getEntriesByType('resource')
            .filter(
              (r) =>
                r.name.includes('/history/') ||
                r.name.includes('/visual/') ||
                r.name.includes('/pairs/'),
            ).length,
      ),
      0,
    )
    await time('comparison', async () => {
      await p
        .getByRole('link', { name: 'Compare', exact: true })
        .evaluate((el) => el.click())
      await p.locator('.cpPane canvas').nth(1).waitFor()
    })
    data.packs = await p.evaluate(
      () =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.name.includes('/history/')).length,
    )
    assert.equal(data.packs, 2)
    await p.keyboard.press('Escape')
    await p.locator('.compare').waitFor({ state: 'detached' })
    const input = p.locator('dialog input').first()
    const opening = performance.now()
    await p.keyboard.press('/')
    await input.waitFor()
    data.openSearch = Math.round(performance.now() - opening)
    for (const term of ['Ottoman Empire', 'Mali Empire']) {
      await time(term, async () => {
        await input.fill(term)
        await p
          .locator('.library .result')
          .filter({ hasText: term })
          .first()
          .waitFor()
      })
    }
    await p.keyboard.press('Escape')
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ port, ...data }))
    await p.close()
  }
} finally {
  await b.close()
}
