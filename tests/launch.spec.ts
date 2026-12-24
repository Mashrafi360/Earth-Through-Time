import { expect, test } from '@playwright/test'
import { alone, within } from '../src/dates.ts'
import { mapped, open } from './open.ts'

test('a date begins with a capital only where it stands alone', () => {
  expect(alone('about 1648 CE')).toBe('About 1648 CE')
  expect(alone('late 3rd century BCE')).toBe('Late 3rd century BCE')
  expect(alone('c. 1340 BCE')).toBe('c. 1340 BCE')
  expect(within('About 1575 CE')).toBe('about 1575 CE')
  expect(within('Late 3rd century BCE')).toBe('late 3rd century BCE')
  expect(within('Qing dynasty')).toBe('Qing dynasty')
})
for (const [width, height] of [
  [390, 844],
  [1280, 720],
])
  test(`a long list scrolls under its heading at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page, '#/at/1650?show=events')
    const panel = page.locator('.panel')
    await expect(panel.getByText('Shah Jahan builds')).toBeInViewport()
    // Whatever is at the height of the close button is behind the heading.
    for (const down of [0, 37, 211]) {
      const free = await panel.evaluate((e, down) => {
        e.scrollTop += down
        const shut = e.querySelector('.shut')!.getBoundingClientRect(),
          head = e.querySelector('h2')!.getBoundingClientRect()
        return head.top <= shut.top && head.bottom >= shut.bottom - 1
      }, down)
      expect(free).toBe(true)
    }
    await panel.getByRole('button', { name: 'Close' }).click()
    await expect(panel).toHaveCount(0)
  })
test('a ring keeps the place of the planet, and the hint waits for it', async ({
  page,
}) => {
  let free = () => {}
  const wait = new Promise<void>((r) => (free = r))
  await page.route('**/planet/**', async (route) => {
    await wait
    await route.continue()
  })
  await page.goto('./#/at/1650')
  const ring = page.locator('.coming')
  await expect(ring).toBeVisible()
  await expect(page.locator('.hint')).toHaveCount(0)
  free()
  await mapped(page)
  await expect(ring).toHaveCount(0)
  await expect(page.locator('.hint')).toBeVisible()
})
test('the planet does not wait for its larger pictures', async ({ page }) => {
  const asked: string[] = []
  // They never come, and the globe stands there all the same.
  await page.route(/\/planet\/(relief|water)-[sm]\.avif/, (route) => {
    asked.push(route.request().url())
    return asked.length > 1 ? route.abort() : undefined
  })
  await page.goto('./#/at/1650')
  await mapped(page)
  await expect(page.locator('.coming')).toHaveCount(0)
  await expect(page.getByText('Part of the planet did not load')).toHaveCount(0)
  await expect.poll(() => asked.length).toBeGreaterThan(1)
})
test('an open event and an open picture name the tab', async ({ page }) => {
  await open(page, '#/at/1650?event=taj')
  await expect(page).toHaveTitle(/^Shah Jahan builds the Taj Mahal/)
  await page.keyboard.press('Escape')
  await expect(page).toHaveTitle(/^1650\sCE/)
  await open(page, '#/pictures?work=wm-9e6354dfe6e3')
  await expect(page).toHaveTitle(/Taj Mahal/)
})
test('a shared link has a picture, and a wrong address a way back', async ({
  page,
  request,
}) => {
  await page.goto('./')
  const card = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content')
  expect((await request.get(new URL(card!).pathname)).ok()).toBe(true)
  // The atlas is a website. It does not offer to be installed.
  await expect(
    page.locator('link[rel=manifest], link[rel=apple-touch-icon]'),
  ).toHaveCount(0)
  await page.goto('./404.html')
  await expect(page.locator('h1')).toHaveText('This page is not on the map')
  await page.getByRole('link').click()
  await expect(page).toHaveTitle('Earth Through Time')
})
