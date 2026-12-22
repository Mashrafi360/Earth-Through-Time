import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const dir = 'screenshots/phase7'
mkdirSync(dir, { recursive: true })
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
    p.on('pageerror', (e) => console.log('ERROR', e.message))
    p.setDefaultTimeout(10000)
    await p.goto('http://localhost:4188')
    for (const [tab, route] of Object.entries({
      maps: 'maps',
      swipe: 'maps&view=swipe',
      photos: 'photos',
      societies: 'societies&a=egypt&b=maya',
      stats: 'stats&x=2019&y=2019',
      places: 'places',
      empires: 'empires',
      bridge: 'photos&pair=london',
      growth: 'maps&x=1960&y=2019&layer=SP.POP.TOTL&c=80,22,4',
    })) {
      if (process.argv[2] && process.argv[2] !== tab) continue
      if (
        (width === 360 || width === 1280) &&
        tab !== 'maps' &&
        tab !== 'places'
      )
        continue
      await p.evaluate((t) => (location.hash = '/compare?tab=' + t), route)
      await p.locator('.pageTabs').waitFor()
      await p.waitForTimeout(260)
      await p.waitForLoadState('networkidle')
      await p.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.querySelectorAll('.cpBody img')]
            .filter((i) => i.getBoundingClientRect().top < innerHeight)
            .map((i) => i.decode()),
        )
      })
      await p.screenshot({ path: dir + '/' + width + '-' + tab + '.png' })
      console.log(
        width,
        tab,
        await p.evaluate(() => [
          document.querySelector('.compare').scrollWidth - innerWidth,
          document.querySelector('header').scrollWidth - innerWidth,
          document.querySelector('.cpBody')?.innerText.slice(0, 8),
        ]),
      )
      if ((width === 360 || width === 1280) && tab === 'places') break
    }
    await p.close()
  }
} finally {
  await b.close()
}
