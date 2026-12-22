import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const dir = 'screenshots/phase6'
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
    p.setDefaultTimeout(15000)
    p.on('pageerror', (e) => console.log(e.message))
    const shot = async (n) => {
      await p.waitForLoadState('networkidle')
      await p.evaluate(async () => {
        const visible = Array.from(
          document.querySelectorAll(
            '.reader img,.featurePanel img,.worldShelf img',
          ),
        ).filter((i) => {
          const b = i.getBoundingClientRect()
          return b.width && b.top < innerHeight && b.bottom > 0
        })
        await Promise.all(visible.map((i) => i.decode()))
        await document.fonts.ready
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        )
      })
      await p.waitForTimeout(300)
      await p.screenshot({ path: dir + '/' + width + '-' + n + '.png' })
      console.log(
        width,
        n,
        await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              '.reader,header,.collection,.spread,.atlas,.exhibit',
            ),
          ]
            .filter((e) => e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.className),
        ),
      )
    }
    await p.goto('http://localhost:4186')
    await p.getByRole('link', { name: 'Library', exact: true }).click()
    await p.getByRole('link', { name: 'Visual archive', exact: true }).click()
    await p.locator('.plates img').first().waitFor()
    await shot('archive')
    if (width === 360 || width === 1280) {
      await p.close()
      continue
    }
    await p.locator('.plates button').nth(1).click()
    await shot('viewer')
    await p.keyboard.press('Escape')
    for (const [name, path, target] of [
      ['profile', 'profile/ottoman', '.profile img'],
      ['egypt', 'profile/egypt', '.profile img'],
      ['world', 'study/world/WLD/2019', '.plot'],
      ['series', 'study/SP.POP.TOTL/IND/2019', '.plot'],
    ]) {
      await p.goto('http://localhost:4186/#/' + path)
      await p.locator(target).first().waitFor()
      await shot(name)
      if (name === 'profile') {
        await p.locator('.storyTrail a').click()
        await shot('timeline')
      }
    }
    await p.getByText('Return to map').click()
    if (width === 390) {
      await p.getByTitle('Reset world view').click()
      await shot('fit')
      await p.getByText('Zoom to fill', { exact: true }).first().click()
    }
    for (const name of ['Population', 'Events']) {
      await p.getByTitle('Map layers').click()
      await p.locator('.themes').getByText(name, { exact: true }).click()
      await p.locator('.mapKey').waitFor()
      if (name === 'Events') {
        await p.locator('.jumps').getByText('1324').click()
        await p.getByTitle('Browse layer features').click()
        await p.locator('.featureRow').click()
        await p.locator('.featurePanel img').waitFor()
      }
      await shot(name)
    }
    await p.close()
  }
} finally {
  await b.close()
}
