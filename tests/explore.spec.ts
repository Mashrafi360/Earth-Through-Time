import { expect, test } from '@playwright/test'
import { periods } from '../src/time/periods.ts'
import { mapped, open } from './open.ts'

test('every time is a page that leads to the next', async ({ page }) => {
  await open(page, '#/explore')
  await page.getByRole('link', { name: /First cities/ }).click()
  for (const [i, p] of periods.entries()) {
    await expect(page.locator('h1')).toHaveText(p.name)
    expect(
      await page.locator('main a[href*="thing="]').count(),
    ).toBeGreaterThan(3)
    expect(
      await page.locator('main a[href*="event="]').count(),
    ).toBeGreaterThan(3)
    if (i < periods.length - 1)
      await page
        .getByRole('link', {
          name: new RegExp('^Next.*' + periods[i + 1].name),
        })
        .click()
  }
})
test('an object on a cover opens beside the globe', async ({ page }) => {
  await open(page, '#/time/modern')
  await page.getByRole('link', { name: /Apollo 11 capsule/ }).click()
  await expect(page).toHaveURL(/#\/at\/.+\?thing=/)
  await expect(page.locator('.panel h2')).toHaveText('Apollo 11 capsule')
})
test('civilizations can be filtered by name and region', async ({ page }) => {
  await open(page, '#/people')
  const names = page.locator('main a[href^="#/profile/"]')
  await expect(names.first()).toBeVisible()
  await page.locator('main input[type=search]').fill('persia')
  await expect(
    page.getByRole('link', { name: /Achaemenid/ }).first(),
  ).toBeVisible()
  await page.locator('main input[type=search]').fill('zzzz')
  await expect(page.locator('main')).toContainText(/No civilization|Nothing/)
})
test('things that were opened are counted and ticked', async ({ page }) => {
  await open(page, '#/at/1500?event=columbus')
  await mapped(page)
  await expect(page.locator('.panel h2')).toHaveText(/Columbus/)
  await page.goto('/#/explore')
  await expect(page.locator('.found')).toContainText(/^1\s*of \d+/)
  // Nothing about it leaves the browser, and it is still there tomorrow.
  await page.reload()
  await expect(page.locator('.found')).toContainText(/^1\s*of \d+/)
})
test('Surprise me opens something new each time', async ({ page }) => {
  await open(page, '#/about')
  const seen = new Set<string>()
  for (let i = 0; i < 6; i++) {
    const from = page.url()
    await page.getByRole('button', { name: 'Surprise me' }).click()
    await expect(page).not.toHaveURL(from)
    await expect(page).toHaveURL(/#\/at\//)
    await expect(page.locator('.panel h2')).toBeVisible()
    seen.add(page.url())
  }
  expect(seen.size).toBe(6)
})
