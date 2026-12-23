import { expect, test } from '@playwright/test'
import { periods } from '../src/time/periods.ts'
import { journeys } from '../src/discover/routes.ts'
import tours from '../src/time/tours.json' with { type: 'json' }
import { open } from './open.ts'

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
test('five words lead through Explore, one page at a time', async ({
  page,
}) => {
  await open(page, '#/explore')
  const words = page.getByRole('navigation', { name: 'Explore' })
  await expect(words.getByRole('link')).toHaveText([
    'Times',
    'Civilizations',
    'Tours',
    'Pictures',
    'Compare',
  ])
  for (const [name, part] of [
    ['Civilizations', '.outlined li'],
    ['Tours', '.covers li'],
    ['Pictures', '.wall li'],
    ['Compare', '.tiles li'],
    ['Times', '.times li'],
  ]) {
    await words.getByRole('link', { name }).click()
    await expect(page.locator('h1')).toHaveText(name)
    await expect(words.locator('[aria-current]')).toHaveText(name)
    await expect(page.locator(part).first()).toBeVisible()
  }
})
test('the choices show one part of a page at a time', async ({ page }) => {
  await open(page, '#/people')
  const names = page.locator('.outlined b'),
    choose = (name: string) =>
      page
        .locator('.choices')
        .getByRole('button', { name, exact: true })
        .click()
  await expect(names).toHaveCount(12)
  await choose('Africa')
  await expect(page).toHaveURL(/in=Africa/)
  await expect(names.filter({ hasText: 'Mali Empire' })).toBeVisible()
  await expect(names.filter({ hasText: 'Ancient Rome' })).toHaveCount(0)
  await choose('All 74')
  await expect(names).toHaveCount(74)
  await expect(page).toHaveURL(/in=all/)
  await page.reload()
  await expect(names).toHaveCount(74)
  // Every tour stands on one of the shelves.
  await page.goto('/#/tours')
  const titles = new Set<string>()
  for (const shelf of [
    'Great events',
    'Ideas',
    'Around the world',
    'In pictures',
  ]) {
    await choose(shelf)
    await expect(
      page.locator('.choices [aria-pressed=true]').first(),
    ).toHaveText(shelf)
    for (const t of await page.locator('.covers b').allTextContents())
      titles.add(t)
  }
  expect(titles.size).toBe(tours.length + journeys.length)
})
test('the pictures hang by time, place, subject and colour', async ({
  page,
}) => {
  await open(page, '#/pictures')
  const wall = page.locator('.wall [data-work]'),
    lit = page.locator('.choices [aria-pressed=true]')
  await expect(lit).toHaveText('Highlights')
  await expect(wall).toHaveCount(24)
  const by = page.getByRole('combobox', { name: 'Arrange the pictures' })
  await by.selectOption('By place')
  await expect(lit).toHaveText('Africa')
  await by.selectOption('By colour')
  await expect(lit).toHaveCount(0)
  await expect(wall).toHaveCount(427)
  // An older link to one subject.
  await page.goto('/#/pictures?category=8')
  await expect(lit).toHaveText('War and diplomacy')
  await page
    .getByRole('searchbox', { name: 'Find a picture' })
    .fill('nefertiti')
  await expect(lit).toHaveCount(0)
  await expect(wall.first()).toContainText(/Nefertiti/)
  await page.locator('.choices').getByRole('button').nth(1).click()
  await expect(
    page.getByRole('searchbox', { name: 'Find a picture' }),
  ).toHaveValue('')
})
test('Compare leads to six pages that lead back', async ({ page }) => {
  await open(page, '#/compare')
  const doors = page.locator('.tiles a')
  await expect(doors).toHaveCount(6)
  for (const name of await doors.locator('h2').allTextContents()) {
    await doors.filter({ hasText: name }).click()
    await expect(page.locator('.crumb')).toHaveText('Compare')
    await page.locator('.crumb').click()
    await expect(page.locator('h1')).toHaveText('Compare')
  }
})
