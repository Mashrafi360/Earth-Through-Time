import { chromium, webkit, firefox } from '@playwright/test'
import assert from 'node:assert/strict'
const engine = { chromium, webkit, firefox }[process.argv[2]]
const b = await engine.launch(
  engine === chromium ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
console.log(b.browserType().name(), b.version())
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    })
    p.setDefaultTimeout(12000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('http://localhost:4176', { waitUntil: 'networkidle' })
    const now = () => Date.now()
    let t = now()
    await p.getByRole('link', { name: 'Data', exact: true }).click()
    await p.locator('.study .plot').waitFor()
    const world = now() - t
    await p.getByText('Indicators', { exact: true }).click()
    await p.locator('.studyLink').first().waitFor()
    t = now()
    await p.locator('.studyLink').first().click()
    await p.locator('.plot svg').waitFor()
    const metric = now() - t
    await p.locator('.plot summary').click()
    assert((await p.locator('.plot tbody tr').count()) > 50)
    await p.getByText('Return to map').click()
    await p.locator('.brand').waitFor()
    assert.deepEqual(errors, [])
    console.log({ width, world, metric })
    await p.close()
  }
} finally {
  await b.close()
}
