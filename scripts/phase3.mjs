import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
const root = 'http://localhost:' + (process.argv[2] || 4176)
const out = 'screenshots/phase3'
mkdirSync(out, { recursive: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 1024],
    [1280, 720],
    [360, 800],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 900,
    })
    p.setDefaultTimeout(15000)
    p.on('pageerror', (e) => console.error(e.message))
    const snap = async (name) => {
      await p.waitForTimeout(450)
      await p.screenshot({ path: out + '/' + width + '-' + name + '.png' })
      console.log(width, name)
    }
    await p.goto(root, { waitUntil: 'networkidle' })
    if (width === 1440 || width === 390) await snap('physical')
    await p.locator('.switchMap').click()
    await p.waitForSelector('canvas')
    await snap('political')
    if (width === 1440 || width === 820) {
      await p.getByTitle('Map layers').click()
      await p.getByLabel('Cities & capitals').check()
      await p.getByTitle('Close layers').click()
      await p.waitForSelector('.marker')
      await snap('cities')
    }
    if (width === 1440) {
      await p.getByRole('link', { name: 'Library', exact: true }).click()
      await snap('directory')
      await p.keyboard.press('Escape')
      await p.getByTitle('Search places').click()
      await p.locator('dialog input').fill('Ottoman')
      await snap('search')
      await p.keyboard.press('Escape')
      await p.getByTitle('Map layers').click()
      await p.getByLabel('Cities & capitals').uncheck()
      await p.getByTitle('Close layers').click()
      await p.getByLabel('Show 1850').click()
      await p.waitForSelector('canvas')
      await snap('regional')
    }
    if (width === 1280 || width === 1440 || width === 390) {
      await p.getByLabel('Show 1914').click()
      await p.waitForSelector('canvas')
      await snap('1914')
      if (width < 600) await p.locator('.mobileIndex').click()
      await p
        .locator('.territories')
        .getByText('Ottoman Empire', { exact: true })
        .click()
      await p.getByText('View full profile').waitFor()
      await snap('ottoman')
      if (width < 600) {
        await p.getByTitle('Collapse information').click()
        await snap('collapsed')
        await p.getByTitle('Expand information').click()
        await p.getByTitle('Expand information').click()
        await snap('expanded')
      }
      await p.getByText('View full profile').click()
      await p.waitForSelector('.reader h1')
      await snap('profile')
    }
    if (width === 1440 || width === 390) {
      await p.getByText('Return to map').click()
      await p.getByTitle('Jump to year').click()
      await p.getByRole('button', { name: '● 100 CE', exact: true }).click()
      await p.waitForSelector('.marker')
      await snap('ancient-points')
      if (width === 1440) {
        await p.getByTitle('Jump to year').click()
        await p.getByRole('button', { name: '● 1200 CE' }).click()
        await p.waitForSelector('.marker')
        await snap('medieval-point')
        await p.getByLabel('Show 1914').click()
        await p.waitForSelector('canvas')
        await p.waitForSelector('.marker')
        await snap('historical-cities')
      }
    }
    await p.close()
  }
} finally {
  await browser.close()
}
