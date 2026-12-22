import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  const session = await page.context().newCDPSession(page)
  const touch = (type, points) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    })
  async function drag(node, from, to) {
    await node.scrollIntoViewIfNeeded()
    const { x, y, width, height } = await node.boundingBox()
    const positions = (a) => a.map((n) => [x + n * width, y + height / 2])
    await touch('touchStart', positions(from))
    for (let step = 1; step <= 6; step++)
      await touch(
        'touchMove',
        positions(from.map((v, i) => v + ((to[i] - v) * step) / 6)),
      )
    await touch('touchEnd', [])
    await page.waitForTimeout(260)
  }
  await page.goto('http://localhost:4188/#/compare?tab=maps&c=25,25,3')
  await page.locator('.cpPane canvas').nth(1).waitFor()
  const cameras = () =>
    page
      .locator('.cpRelief')
      .evaluateAll((els) =>
        els.map(
          (e) => e.style.backgroundPosition + ' ' + e.style.backgroundSize,
        ),
      )
  const prior = await cameras()
  const node = page.locator('.cpWindow').first()
  await drag(node, [0.55], [0.29])
  const afterPan = await cameras()
  assert.notDeepEqual(prior, afterPan)
  assert.equal(afterPan[0], afterPan[1])
  await drag(node, [0.35, 0.65], [0.2, 0.8])
  const afterPinch = await cameras()
  assert.notDeepEqual(afterPinch, afterPan)
  assert.equal(afterPinch[0], afterPinch[1])
  await page.getByText('Swipe', { exact: true }).tap()
  const map = page.getByLabel('Map divider')
  await drag(map, [0.5], [0.75])
  assert.ok(+(await map.inputValue()) > 64)
  await page.locator('.pageTabs').getByText('Then & now').tap()
  const image = page.getByLabel('Image divider')
  await drag(image, [0.5], [0.24])
  assert.ok(+(await image.inputValue()) < 35)
  const split = await image.inputValue()
  await page.reload()
  assert.equal(await image.inputValue(), split)
  console.log(
    browser.version(),
    '390x844 touch emulation, reduced motion',
    JSON.stringify({ prior, afterPan, afterPinch, split }),
    'OK',
  )
} finally {
  await browser.close()
}
