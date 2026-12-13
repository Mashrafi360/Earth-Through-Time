import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('screenshots/phase4', { recursive: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 1024],
    [360, 800],
    [1280, 720],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 900,
    })
    p.on('pageerror', (e) => console.error(e.message))
    for (const [name, hash] of Object.entries({
      map: '',
      world: 'study/world/WLD/2019',
      series: 'study/SP.POP.TOTL/IND/2019',
      index: 'study/index/WLD/1914',
      mali: 'profile/mali',
      early: 'study/world/WLD/-200',
    })) {
      if ([1280, 360].includes(width) && !['map', 'world'].includes(name))
        continue
      await p.goto('http://localhost:4176/#/' + hash, {
        waitUntil: 'networkidle',
      })
      if (name === 'map') await p.locator('.brand').waitFor()
      else if (name === 'mali') await p.locator('.topics').waitFor()
      else await p.locator('.study h1').waitFor()
      if (name === 'series') await p.locator('.plot').waitFor({ timeout: 5000 })
      await p.waitForTimeout(300)
      await p.evaluate(() => document.fonts.ready)
      console.log(
        width,
        name,
        await p.evaluate(() =>
          [...document.querySelectorAll('header,.reader,.columns')].map(
            (el) => el.scrollWidth - el.clientWidth,
          ),
        ),
      )
      await p.screenshot({
        path: 'screenshots/phase4/' + width + '-' + name + '.png',
      })
    }
    await p.close()
  }
} finally {
  await b.close()
}
