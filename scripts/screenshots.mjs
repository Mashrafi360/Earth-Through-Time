import { chromium } from '@playwright/test'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
const page = await browser.newPage()
page.on('pageerror', console.error)
for (let [width, height] of [
  [1440, 900],
  [390, 844],
  [820, 1024],
  [1280, 720],
]) {
  await page.setViewportSize({ width, height })
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' })
  await page.screenshot({ path: 'screenshots/' + width + '.png' })
}
await browser.close()
