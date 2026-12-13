import { chromium, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
const dir = 'screenshots/phase9'
mkdirSync(dir, { recursive: true })
try {
  for (const [width, height, family, metric, year, label] of [
    [1440, 900, 'Infrastructure', 'ancientRoads', 117, 'Roman period'],
    [820, 1024, 'Trade', 'markets', 1200, 'Period examples'],
    [390, 844, 'Trade', 'markets', 1500, 'Period examples'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      hasTouch: width < 1000,
    })
    page.setDefaultTimeout(12000)
    await page.goto('http://localhost:4190/', { waitUntil: 'networkidle' })
    await page.getByTitle('Map layers').click()
    await page.locator('.themes').getByText(family, { exact: true }).click()
    await page.getByLabel('Layer metric').selectOption(metric)
    await page
      .getByLabel('Show ' + year, { exact: true })
      .evaluate((el) => el.click())
    await expect(page.locator('.mapKey')).toContainText(label, {
      timeout: 10000,
    })
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(450)
    await page.screenshot({ path: dir + '/' + width + '-' + metric + '.png' })
    console.log(width, metric, year, await page.locator('.mapKey').innerText())
    const title =
      width === 1440 ? 'Via Aurelia' : width === 820 ? 'Quanzhou' : 'Timbuktu'
    await page.getByTitle('Browse layer features').click()
    await page.getByLabel('Filter layer features').fill(title)
    await page.locator('.featureRow').filter({ hasText: title }).first().click()
    await page.waitForTimeout(600)
    await page.screenshot({
      path: dir + '/' + width + '-' + metric + '-detail.png',
    })
    console.log(title, 'selected')
    await page.close()
  }
} finally {
  await browser.close()
}
