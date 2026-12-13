import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { stops, journeys, stories } from '../src/discover/routes.ts'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://localhost:' + (process.argv[2] || '4189'))
  const visit = async (route) =>
    p.evaluate((q) => (location.hash = '/discover?' + q), route)
  for (const s of stops) {
    await visit('item=' + s.id)
    await p
      .locator('.dsSpread h1')
      .getByText(s.title, { exact: true })
      .or(p.locator('.dsSpread h1').filter({ hasText: s.title }))
      .first()
      .waitFor()
    await p.locator('.dsFrame img').evaluate((el) => el.decode())
    assert.equal(await p.locator('.cpPin').count(), s.point.length ? 1 : 0)
    assert.ok((await p.locator('.dsSpread details a').count()) >= 2)
    assert.ok((await p.locator('.dsLinks a').count()) > 0)
    assert.equal(
      await p.locator('.ds').evaluate((el) => el.scrollWidth - el.clientWidth),
      0,
    )
    await p.locator('.dsSpread summary').tap()
    assert.equal(
      await p.locator('.dsSpread details').evaluate((el) => el.open),
      true,
    )
    console.log(s.id, 'OK')
  }
  for (const j of journeys.concat(stories)) {
    await visit('path=' + j.id)
    await p.locator('.ds h1').filter({ hasText: j.title }).waitFor()
    for (const [idx, id] of j.ids.entries()) {
      await p.locator('.dsRail a').nth(idx).tap()
      await p.waitForFunction(
        (k) =>
          document
            .querySelector('.dsRail [aria-current]')
            ?.getAttribute('href')
            ?.endsWith('item=' + k),
        id,
      )
    }
    console.log(j.id, j.ids.length, 'stops OK')
  }
  assert.deepEqual(errors, [])
  console.log(
    stops.length +
      ' images, ' +
      (journeys.length + stories.length) +
      ' sequences, mobile touch and credit checks passed',
  )
} finally {
  await b.close()
}
