import { chromium, webkit, firefox } from '@playwright/test'
import assert from 'node:assert/strict'
const [engine = 'chromium', port = '4185', version = '5'] =
  process.argv.slice(2)
const b = await { chromium, webkit, firefox }[engine].launch(
  engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
console.log(engine, b.version(), 'phase', version)
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    })
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('http://localhost:' + port, { waitUntil: 'networkidle' })
    const info = await page.evaluate(() => ({
      bytes: performance
        .getEntriesByType('resource')
        .reduce((n, r) => n + r.encodedBodySize, 0),
      FCP: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      initialPacks: performance
        .getEntriesByType('resource')
        .filter((r) => /\/(series|layers|maps|history)\//.test(r.name)).length,
      heap: performance.memory?.usedJSHeapSize,
    }))
    assert.equal(info.initialPacks, 0)
    const act = async (key, fn) => {
      const t = performance.now()
      await fn()
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      info[key] = Math.round(performance.now() - t)
    }
    const click = (l) => l.evaluate((el) => el.click())
    const pan = () => page.locator('.viewport').press('ArrowRight')
    const zoom = () => click(page.getByTitle('Zoom in'))
    await act('modernMs', async () => {
      await click(page.locator('.switchMap'))
      await page.waitForSelector('canvas')
    })
    await act('zoomMs', zoom)
    await act('panMs', pan)
    await act('historicalMs', async () => {
      await click(page.getByLabel('Show 2010'))
      await page.waitForFunction(() =>
        document.querySelector('.reference')?.textContent.includes('2010'),
      )
    })
    await page.getByLabel('Playback speed').selectOption('4')
    await act('political4xMs', async () => {
      await click(page.getByTitle('Play snapshots'))
      await page.waitForFunction(
        () =>
          document.querySelector('.reference')?.textContent.includes('2019') &&
          document.querySelector('canvas'),
      )
    })
    await page.getByTitle('Search places').click()
    await act('searchMs', async () => {
      await page.locator('dialog input').fill('Ottoman')
      await page.waitForSelector('.result')
    })
    await page.keyboard.press('Escape')
    if (version === '5') {
      const choose = async (name, selector = '.mapKey') => {
        await click(page.getByTitle('Map layers'))
        await act(name, async () => {
          await click(page.locator('.themes').getByText(name, { exact: true }))
          await page.waitForSelector(selector)
        })
      }
      await choose('Population')
      assert.match(await page.locator('.mapKey').textContent(), /2019 CE/)
      await act('layerZoom', zoom)
      await act('layerPan', pan)
      await act('layer4xMs', async () => {
        await click(page.getByTitle('Play snapshots'))
        await page.waitForFunction(() =>
          document.querySelector('.mapKey')?.textContent.includes('2020 CE'),
        )
      })
      await page.evaluate(() =>
        document.querySelector('[title="Pause"]')?.click(),
      )
      await choose('Economy')
      await click(page.getByText('Present', { exact: true }).last())
      await page.waitForFunction(() =>
        document.querySelector('.mapKey')?.textContent.includes('Present'),
      )
      await choose('Infrastructure')
      assert.match(await page.locator('.mapKey').textContent(), /10029/)
      await act('roadsPan', pan)
      await choose('Energy')
      await act('plants', async () => {
        await page.getByLabel('Layer metric').selectOption('plants')
        await page.waitForFunction(() =>
          document.querySelector('.mapKey')?.textContent.includes('9126'),
        )
      })
      await act('plantsPan', pan)
      await choose('Events')
      await page.locator('.jumps').getByText('1324').click()
      await page.waitForSelector('canvas')
      await click(page.getByTitle('Browse layer features'))
      await click(page.locator('.featureRow').first())
      assert.match(await page.locator('.featurePanel').textContent(), /Cairo/)
    }
    info.heapAfter = await page.evaluate(
      () => performance.memory?.usedJSHeapSize,
    )
    assert.deepEqual(errors, [])
    console.log(width, JSON.stringify(info))
    await page.close()
  }
} finally {
  await b.close()
}
