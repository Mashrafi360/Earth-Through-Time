import { chromium, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const engine = process.argv[2] || 'chromium'
const b = await { chromium, webkit }[engine].launch(
  engine === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
const dir = 'screenshots/phase8'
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
      hasTouch: width <= 820,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => console.error(e.message))
    await p.goto('http://localhost:4189', { waitUntil: 'networkidle' })
    const initial = await p.evaluate(() => [
      performance
        .getEntriesByType('resource')
        .reduce((v, x) => v + x.encodedBodySize, 0),
      performance
        .getEntriesByType('resource')
        .filter((x) => /Discover-|\/visual\/|\/pairs\//.test(x.name)).length,
      document.querySelector('header').scrollWidth - innerWidth,
    ])
    console.log(engine, width, initial)
    assert.equal(initial[1], 0)
    for (const [name, route, sel] of [
      ['discover', '', '.dsHero img'],
      ['journey', 'path=land', '.dsFrame img'],
      ['connections', 'path=capital', '.dsFrame img'],
      ['projects', 'tab=Megaprojects', '.dsHero img'],
      ['crossing', 'item=padma', '.dsFrame img'],
      ['random', 'random', '.dsFrame img'],
    ]) {
      const start = performance.now()
      if (name === 'discover')
        await p
          .getByRole('link', { name: 'Stories', exact: true })
          .evaluate((el) => el.click())
      else if (name === 'random')
        await p.getByText('Surprise me', { exact: true }).click()
      else await p.evaluate((q) => (location.hash = '/discover?' + q), route)
      await p.waitForTimeout(60)
      await p
        .locator(sel)
        .first()
        .evaluate((i) => i.decode())
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      )
      const ms = Math.round(performance.now() - start)
      await p.waitForLoadState('networkidle')
      const info = await p.evaluate(() => [
        document.querySelector('.ds').scrollWidth - innerWidth,
        document.querySelector('.ds h1').textContent,
      ])
      console.log(width, name, ms, ...info)
      if (engine === 'chromium')
        await p.screenshot({ path: dir + '/' + width + '-' + name + '.png' })
      if (width === 360 || width === 1280) break
    }
    await p.close()
  }
} finally {
  await b.close()
}
