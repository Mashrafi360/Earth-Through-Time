import { expect, test, type Page } from '@playwright/test'
import { mapped, open } from './open.ts'

const doors = (page: Page) => page.getByRole('navigation', { name: 'Main' }),
  door = (page: Page, name: string) =>
    doors(page).getByRole('link', { name, exact: true })
// Which way each page went.
const watch = (page: Page) =>
  page.addInitScript(() => {
    const ways: string[] = []
    Object.assign(window, { ways })
    new MutationObserver(() => {
      const way = document.documentElement.dataset.pass
      if (way) ways.push(way)
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-pass'],
    })
  })
const ways = (page: Page) =>
  page.evaluate(() => (window as unknown as { ways: string[] }).ways)

test('the front page stands before the three doors', async ({ page }) => {
  await open(page)
  await expect(door(page, 'Library')).toBeVisible()
  await expect(doors(page).locator('[aria-current]')).toHaveCount(0)
  await door(page, 'Map').click()
  await mapped(page)
  await expect(doors(page).locator('[aria-current]')).toHaveText('Map')
  await page.getByRole('link', { name: 'Earth Through Time, home' }).click()
  await expect(doors(page).locator('[aria-current]')).toHaveCount(0)
})
test('one page gives way to the next without a jump', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await watch(page)
  await open(page, '#/at/1500')
  for (const [name, heading] of [
    ['Library', 'Times'],
    ['Play', 'Play'],
    ['Map', /1500\sCE$/],
  ] as const) {
    await door(page, name).click()
    await expect(page.locator('h1')).toHaveText(heading)
  }
  await expect(page.locator('html')).not.toHaveAttribute('data-pass')
  expect(await ways(page)).toEqual(['from', 'on', 'to'])
  await expect(page.locator('.stage .sphere')).toHaveCSS('opacity', '1')
  // A panel on the map is no other page.
  await page.locator('.around .text').click()
  await expect(page.locator('.panel')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.panel')).toHaveCount(0)
  expect(await ways(page)).toHaveLength(3)
})
test('someone who changes pages quickly ends up on the last one', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page, '#/at/1500')
  await page.evaluate(async () => {
    for (const to of [
      '#/explore',
      '#/at/1500',
      '#/play',
      '#/at/1500',
      '#/people',
    ]) {
      location.hash = to
      await new Promise((go) => setTimeout(go, 90))
    }
  })
  await expect(page.locator('h1')).toHaveText('Civilizations')
  await expect(page.locator('html')).not.toHaveAttribute('data-pass')
  await expect(page.locator('.world')).toHaveCount(0)
  expect(errors).toEqual([])
})
test('Back finds a long page where it was left', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, '#/people')
  await expect(page.locator('main h1')).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }))
  await page.waitForTimeout(100)
  await door(page, 'Map').click()
  await mapped(page)
  await page.goBack()
  await expect(page.locator('h1')).toHaveText('Civilizations')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(900)
  // Also when a filter was set on the way.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.locator('main button[aria-pressed=false]').nth(1).click()
  await expect(page).toHaveURL(/\?/)
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }))
  await page.waitForTimeout(100)
  await door(page, 'Map').click()
  await mapped(page)
  await page.goBack()
  await expect(page).toHaveURL(/\?/)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(300)
  // A link opens its page at the top.
  await door(page, 'Play').click()
  await expect(page.locator('h1')).toHaveText('Play')
  expect(await page.evaluate(() => scrollY)).toBe(0)
})
test('less movement means the page is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await watch(page)
  await open(page, '#/at/1500')
  await door(page, 'Library').click()
  await expect(page.locator('h1')).toHaveText('Times')
  expect(await ways(page)).toEqual([])
})
