import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('screenshots/phase5', { recursive: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 1024],
    [360, 800],
    [1280, 720],
  ]) {
    if (
      process.argv.length > 2 &&
      !process.argv.slice(2).includes(String(width))
    )
      continue
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 900,
    })
    p.setDefaultTimeout(20000)
    p.on('pageerror', (e) => console.error(e))
    await p.goto('http://localhost:4185/', { waitUntil: 'networkidle' })
    const shot = async (n) => {
      await p.waitForTimeout(230)
      await p.screenshot({
        path: 'screenshots/phase5/' + width + '-' + n + '.png',
      })
      console.log(width, n)
    }
    const menu = () => p.getByTitle('Map layers').click()
    const choose = async (name) => {
      await p
        .locator('.themes')
        .getByRole('button', { name, exact: true })
        .click()
      await p.locator('.mapKey').waitFor()
    }
    await menu()
    await shot('menu')
    await choose('Population')
    await shot('population')
    if (width === 360 || width === 1280) {
      await p.close()
      continue
    }
    await p.getByTitle('Browse layer features').click()
    await p.getByLabel('Filter layer features').fill('India')
    await p
      .locator('.featureRow')
      .filter({ hasText: /^India/ })
      .first()
      .click()
    await p.locator('.featurePanel .plot').waitFor()
    await shot('detail')
    await p.getByTitle('Close layer information').click()
    await p.getByTitle('Reset world view').click()
    await menu()
    await choose('Infrastructure')
    if (width === 820) {
      const button = await p
        .getByText('Zoom to fill', { exact: true })
        .boundingBox()
      const key = await p.locator('.mapKey').boundingBox()
      if (!button || !key || button.x < key.x + key.width)
        throw Error('Fit controls overlap')
    }
    await shot('roads')
    await p.getByLabel('Layer metric').selectOption('railroads')
    await p.locator('.mapKey').waitFor()
    await shot('rail')
    await menu()
    await choose('Trade')
    await p.getByLabel('Layer metric').selectOption('ports')
    await p.locator('.mapKey').waitFor()
    await shot('ports')
    await menu()
    await choose('Energy')
    await p.getByLabel('Layer metric').selectOption('plants')
    await p.locator('.mapKey').waitFor()
    await p.getByText('View US plants ↗').click()
    await shot('plants')
    await p.getByTitle('Reset world view').click()
    await menu()
    await choose('Events')
    await p.getByRole('button', { name: '1324', exact: true }).click()
    await p.locator('.political').waitFor()
    await shot('event')
    await p.getByTitle('Browse layer features').click()
    await p.locator('.featureRow').first().click()
    await shot('cairo')
    await p.getByTitle('Close layer information').click()
    for (const [name, route, selector] of [
      ['profile', 'profile/ottoman', '.topics'],
      ['world', 'study/world/WLD/2019', '.plot'],
      ['series', 'study/SP.POP.TOTL/IND/2019', '.plot'],
    ]) {
      await p.goto('http://localhost:4185/#/' + route)
      await p.locator(selector).waitFor()
      await shot(name)
    }
    await p.close()
  }
} finally {
  await b.close()
}
