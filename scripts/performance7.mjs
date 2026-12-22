import { chromium, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
const [engine = 'chromium', port = '4188'] = process.argv.slice(2)
const b = await { chromium, webkit }[engine].launch(
  engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
console.log('Comparison', engine, b.version())
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    })
    p.setDefaultTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('http://localhost:' + port, { waitUntil: 'networkidle' })
    const result = await p.evaluate(() => ({
      width: innerWidth,
      initial: performance
        .getEntriesByType('resource')
        .filter((r) => /\/pairs\/|\/Compare-/.test(r.name)).length,
    }))
    assert.equal(result.initial, 0)
    async function time(key, fn) {
      const t = performance.now()
      await fn()
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      )
      result[key] = Math.round(performance.now() - t)
    }
    const click = (l) => l.evaluate((el) => el.click())
    const tab = (t) => click(p.locator('.pageTabs').getByText(t, { exact: true }))
    await time('pairMs', async () => {
      await click(p.getByRole('link', { name: 'Compare', exact: true }))
      await p.locator('.cpPane canvas').nth(1).waitFor()
    })
    result.packs = await p.evaluate(
      () =>
        performance
          .getEntriesByType('resource')
          .filter((x) => x.name.includes('/history/')).length,
    )
    await time('zoomMs', () => click(p.getByTitle('Left zoom in')))
    await time('panMs', () =>
      p.locator('.cpWindow').first().press('ArrowRight'),
    )
    const mapStyles = await p
      .locator('.cpRelief')
      .evaluateAll((els) => els.map((e) => e.getAttribute('style')))
    assert.equal(mapStyles[0], mapStyles[1])
    await time('photosMs', async () => {
      await tab('Then & now')
      await p.locator('.cpPhoto img').last().waitFor()
      await p
        .locator('.cpPhoto img')
        .evaluateAll((els) => Promise.all(els.map((i) => i.decode())))
    })
    await time('sliderMs', () =>
      p.getByLabel('Image divider').press('ArrowRight'),
    )
    assert.equal(await p.getByLabel('Image divider').inputValue(), '51')
    await tab('Empires')
    await p.locator('.cpPane canvas').waitFor()
    await click(p.locator('.cpRail').getByText('1886', { exact: true }))
    await p.waitForFunction(() =>
      document.querySelector('.cpStamp')?.textContent.includes('1886'),
    )
    await time('playMs', async () => {
      await click(p.getByTitle('Play empire'))
      await p.waitForFunction(() =>
        document.querySelector('.cpStamp')?.textContent.includes('1914'),
      )
    })
    assert.deepEqual(errors, [])
    console.log(JSON.stringify(result))
    await p.close()
  }
} finally {
  await b.close()
}
