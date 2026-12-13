import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 1024],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 900,
    })
    for (const [name, route, selector] of [
      ['regions', 'study/world/WLD/2019', '.split'],
      ['energy', 'profile/ghana/13', '.topics select'],
      ['daily-life', 'profile/mali/10', '.topics select'],
      ['ranking', 'study/SP.POP.TOTL/IND/2019', '.plot summary'],
    ]) {
      await p.goto('http://localhost:4176/#/' + route)
      await p.locator(selector).waitFor()
      if (name === 'energy') await p.locator('.plot').waitFor()
      if (name === 'regions')
        await p.getByLabel('Inspect region').selectOption('SSF')
      await p.evaluate(() => document.fonts.ready)
      await p.locator(selector).evaluate((el) => {
        el.scrollIntoView()
        el.closest('.reader').scrollBy(0, -100)
      })
      await p.waitForTimeout(400)
      await p.screenshot({
        path: 'screenshots/phase4/' + width + '-' + name + '.png',
      })
      console.log(width, name)
    }
    await p.close()
  }
} finally {
  await b.close()
}
