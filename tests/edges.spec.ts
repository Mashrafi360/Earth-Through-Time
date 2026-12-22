import { expect, test, type Page } from '@playwright/test'
import { mapped, open, watch } from './open.ts'

// The space a piece of text really takes, not the box around it.
const ink = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((e) => {
      const range = document.createRange()
      range.selectNodeContents(e)
      const { left, right, top, bottom } = range.getBoundingClientRect()
      return { left, right, top, bottom }
    })
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
  [1366, 620],
]) {
  test(`the year keeps clear of the words at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    const lead = await ink(page, '.lead h1'),
      year = await ink(page, '.numeral'),
      seen = await page
        .locator('.numeral')
        .evaluate((e) => getComputedStyle(e).opacity !== '0')
    if (seen)
      expect(year.top > lead.bottom || year.left > lead.right).toBe(true)
    // The widest year in the atlas, with its era.
    await open(page, '#/at/-3000')
    await mapped(page)
    expect((await ink(page, '.numeral')).right).toBeLessThanOrEqual(width)
    // The headline sits on the row of links without touching it.
    const news = await ink(page, '.around li span'),
      row = await ink(page, '.survey')
    expect(news.bottom <= row.top || news.top >= row.bottom).toBe(true)
  })
}
test('a turned phone keeps every control inside the window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const hash of ['#/at/1500', '#/numbers', '#/compare?tab=maps']) {
    await open(page, hash)
    await page.setViewportSize({ width: 844, height: 390 })
    for (const b of await page.locator('#main button:visible').all()) {
      const r = (await b.boundingBox())!
      // The strip of dates scrolls sideways, and its period names with it.
      if (!(await b.evaluate((e) => !!e.closest('.flow')))) {
        expect(r.x).toBeGreaterThanOrEqual(-1)
        expect(r.x + r.width).toBeLessThanOrEqual(845)
      }
      expect(r.y + r.height).toBeLessThanOrEqual(391)
    }
    await page.setViewportSize({ width: 390, height: 844 })
  }
})
test('a page that cannot be downloaded leaves the others working', async ({
  page,
}) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.route('**/assets/Gallery-*.js', (r) => r.abort())
  await page.evaluate(() => (location.hash = '#/pictures'))
  await expect(page.locator('h1')).toHaveText('This page did not load')
  await page.evaluate(() => (location.hash = '#/people'))
  await expect(page.locator('.lifelines')).toBeVisible()
})
test('a story whose map is missing offers another try', async ({ page }) => {
  let block = true
  await page.route('**/clio-*', (r) => (block ? r.abort() : r.continue()))
  await open(page, '#/profile/mali')
  const alert = page.getByRole('alert').filter({ hasText: 'The map for' })
  await expect(alert).toBeVisible()
  block = false
  await alert.getByRole('button').click()
  await expect(alert).toBeHidden()
})
test('the planet comes back after the graphics card resets', async ({
  page,
}) => {
  const bad = watch(page)
  await open(page, '#/at/1500')
  await mapped(page)
  await page.evaluate(() => {
    const cards = [...document.querySelectorAll('canvas')].flatMap(
      (c) => c.getContext('webgl2')?.getExtension('WEBGL_lose_context') ?? [],
    )
    cards.forEach((c) => c.loseContext())
    setTimeout(() => cards.forEach((c) => c.restoreContext()), 300)
  })
  await expect(page.locator('.stage')).toHaveClass(/waiting/)
  await expect(page.locator('.stage')).not.toHaveClass(/waiting/)
  await expect(page.getByRole('alert')).toBeHidden()
  expect(bad).toEqual([])
})
test('the name in the corner leads back to the opening', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await expect(page.locator('h1')).toContainText('1500')
  await page.getByRole('link', { name: /home/ }).click()
  await expect(page.getByRole('button', { name: 'Open the map' })).toBeVisible()
  await expect(page).toHaveTitle('Earth Through Time')
  await page.goBack()
  await expect(page.locator('h1')).toContainText('1500')
})
test('Back closes a picture and stays with the pictures', async ({ page }) => {
  await open(page, '#/pictures')
  await page.locator('main button:has(img)').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page).toHaveURL(/work=/)
  await page.goBack()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL(/#\/pictures$/)
  await expect(page.locator('main button:has(img)').first()).toBeVisible()
})
test('a link starts a page afresh and Back keeps its place', async ({
  page,
}) => {
  const doors = page.getByRole('navigation', { name: 'Main' })
  await open(page, '#/pictures?q=gold')
  await expect(page.locator('main input[type=search]')).toHaveValue('gold')
  await doors.getByRole('link', { name: 'Explore' }).click()
  const all = page.getByRole('link', { name: 'All 74 civilizations' })
  await all.scrollIntoViewIfNeeded()
  const from = await page.evaluate(() => scrollY)
  expect(from).toBeGreaterThan(300)
  await all.click()
  await expect(page.locator('h1')).toHaveText('Civilizations')
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.goBack()
  await expect(page.locator('h1')).toHaveText('Explore')
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(from - 200)
  await doors.getByRole('link', { name: 'Explore' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})
test('browser shortcuts do not step a journey', async ({ page }) => {
  await open(page, '#/tours?path=records')
  const title = await page.locator('h1').textContent()
  await page.evaluate(() =>
    dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        altKey: true,
        bubbles: true,
      }),
    ),
  )
  await page.waitForTimeout(300)
  await expect(page.locator('h1')).toHaveText(title!)
})
