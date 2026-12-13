import { chromium, webkit, firefox } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const engine = process.argv[2] || 'chromium'
const b = await { chromium, webkit, firefox }[engine].launch(
  engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
const dir = 'screenshots/phase9'
mkdirSync(dir, { recursive: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [820, 1024],
    [390, 844],
    [360, 800],
    [1280, 720],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(engine === 'webkit' ? 45000 : 12000)
    await p.goto(process.env.ATLAS_URL || 'http://localhost:4190', {
      waitUntil: 'networkidle',
    })
    const settle = async () =>
      p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
    const shot = async (name) => {
      await p.waitForLoadState('networkidle')
      await settle()
      const excess = await p.evaluate(() =>
        [...document.querySelectorAll('.reader,.ds,.cpBody,.cpControls')].map(
          (v) => v.scrollWidth - v.clientWidth,
        ),
      )
      if (excess.some((x) => x > 2))
        console.log(name, width, 'overflow', excess)
      if (engine === 'chromium')
        await p.screenshot({ path: dir + '/' + width + '-' + name + '.png' })
    }
    const stats = { width }
    await p.keyboard.press('/')
    const input = p.locator('dialog input').first()
    let t = performance.now()
    await input.fill('Srivijaya')
    await p
      .locator('dialog')
      .getByText(/Srivijaya/)
      .first()
      .waitFor()
    stats.search = Math.round(performance.now() - t)
    await p.keyboard.press('Escape')
    await p.getByLabel('Show 117', { exact: true }).evaluate((el) => el.click())
    await p.locator('canvas.political').waitFor()
    await shot('frontier')
    for (const [name, route, selector] of [
      ['discover', 'discover', '.dsHero img'],
      ['journey', 'discover?path=stonework&item=enclosure', '.dsFrame img'],
      ['profile', 'profile/zim', '.piece.profile img'],
      ['archive', 'archive?q=bridge', '.plates img'],
      ['compare', 'compare?tab=maps&x=117&y=200&c=17,38,4', '.cpPane canvas'],
      ['glacier', 'compare?tab=photos&pair=columbia-glacier', '.cpPhoto img'],
      ['income', 'study/MPD.PC/IND/1821', '.plot svg'],
    ]) {
      t = performance.now()
      await p.evaluate((r) => (location.hash = '/' + r), route)
      if (name === 'discover') await p.waitForTimeout(60)
      await p
        .locator(selector)
        .first()
        .evaluate((el) => (el instanceof HTMLImageElement ? el.decode() : true))
      await settle()
      stats[name] = Math.round(performance.now() - t)
      await shot(name)
      if (width === 360 || width === 1280) break
    }
    assert.deepEqual(errors, [])
    console.log(engine, stats)
    await p.close()
  }
} finally {
  await b.close()
}
