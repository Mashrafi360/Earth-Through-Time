import { chromium } from '@playwright/test'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
const page = await browser.newPage()
page.on('pageerror', console.error)
for (const [width, height, year] of [
  [1440, 900, 1914],
  [1280, 720, 1990],
  [820, 1024, 1886],
  [390, 844, 1945],
]) {
  await page.setViewportSize({ width, height })
  await page.goto('http://localhost:' + (process.argv[2] ?? 3000), {
    waitUntil: 'networkidle',
  })
  const capture = (name) =>
    page.screenshot({
      path: 'screenshots/phase2/' + width + '-' + name + '.png',
      animations: 'disabled',
    })
  await capture('modern')
  await page.getByLabel('Show ' + year).click()
  await page.locator('canvas').waitFor()
  await capture(year)
  if (width === 390 || width === 1440) {
    await page.getByTitle('Search places').click()
    await page.locator('dialog input').fill('ottoman')
    await page.getByLabel('Ottoman Empire 1914').click()
    await page.locator('h1').getByText('Ottoman Empire').waitFor()
    await page.waitForLoadState('networkidle')
    await capture('ottoman')
  }
}
await browser.close()
