import { expect, test, type Page } from '@playwright/test'
import { mapped, open } from './open.ts'

// Read back what the map letters, one drawing at a time.
const listen = (page: Page) =>
  page.addInitScript(() => {
    type Mark = { c: string; x: number; y: number }
    const drawn = { now: [] as Mark[] },
      { clearRect, fillText } = CanvasRenderingContext2D.prototype
    CanvasRenderingContext2D.prototype.clearRect = function (...a) {
      if (this.canvas.isConnected) drawn.now = []
      return clearRect.apply(this, a)
    }
    CanvasRenderingContext2D.prototype.fillText = function (c, x, y) {
      const m = this.getTransform()
      drawn.now.push({ c, x: m.e / m.a + x, y: m.f / m.d + y })
      return fillText.call(this, c, x, y)
    }
    Object.assign(window, { drawn })
  })
const lettering = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { drawn: { now: { c: string }[] } }).drawn.now
      .map((m) => m.c)
      .join('')
      .replace(/\s/g, ''),
  )
// What lies under a grid of points, from the words beside the pointer.
async function under(page: Page, room: [number, number, number, number]) {
  const found = new Map<string, number>(),
    [l, t, r, b] = room
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 4; k++) {
      await page.mouse.move(
        l + ((i + 0.5) / 5) * (r - l),
        t + ((k + 0.5) / 4) * (b - t),
      )
      await page.waitForTimeout(40)
      // In one go, because it may leave at any moment.
      const name = await page.evaluate(
        () => document.querySelector<HTMLElement>('.tip')?.innerText ?? '',
      )
      if (name) found.set(name, (found.get(name) ?? 0) + 1)
    }
  return found
}
for (const [year, x, y, width, height] of [
  ['1886', 0.5, 0.33, 390, 844],
  ['1914', 0.52, 0.66, 900, 640],
  ['10001', 0.47, 0.3, 900, 640],
  ['10001', 0.4, 0.5, 390, 844],
] as const)
  test(`areas that fill the map keep their names, ${year} at ${width}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await listen(page)
    await open(page, '#/at/' + year)
    await mapped(page)
    let checked = 0
    for (const turns of [5, 4, 4]) {
      await page.mouse.move(width * x, height * y)
      for (let i = 0; i < turns; i++) await page.mouse.wheel(0, -160)
      await page.waitForTimeout(500)
      const top = (await page.locator('.top').boundingBox())!,
        foot = (await page.locator('.river').boundingBox())!,
        tools = (await page.locator('.tools').boundingBox())!,
        seen = await under(page, [
          8,
          top.y + top.height + 8,
          tools.x - 8,
          foot.y - 8,
        ])
      for (const [name, points] of seen) {
        if (points < 3) continue
        checked++
        await expect
          .poll(() => lettering(page), { message: `${name} is named` })
          .toContain(name.replace(/\s/g, ''))
      }
    }
    expect(checked).toBeGreaterThan(1)
  })
