import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { profiles } from '../src/library/records.ts'
import { mapped, open } from './open.ts'

const moments: { id: string; title: string }[] = JSON.parse(
  readFileSync('src/time/moments.json', 'utf8'),
)
test('a civilization is told in full on a page that stays still', async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 751 })
  await open(page, '#/profile/dual')
  // The first words are there without a turn of the wheel.
  await expect(page.locator('.overview')).toBeInViewport({ ratio: 1 })
  for (const name of [
    'In short',
    'How it began',
    'Key dates',
    'Where it was',
    'How it was ruled',
    'How people lived',
    'Beliefs, art and ideas',
    'How it ended, and what came after',
    'Good to know',
    'Sources',
  ])
    await expect(page.getByRole('heading', { name })).toBeAttached()
  // Nothing moves behind the words, and the text has a size that is good to read.
  await page.waitForLoadState('networkidle')
  const before = await page.screenshot()
  await page.waitForTimeout(1500)
  expect((await page.screenshot()).equals(before)).toBe(true)
  const sizes = await page
    .locator('.column section > p, .overview')
    .evaluateAll((l) => l.map((e) => parseFloat(getComputedStyle(e).fontSize)))
  expect(Math.min(...sizes.filter((s) => s > 15))).toBeGreaterThanOrEqual(16)
  expect(Math.max(...sizes)).toBeLessThanOrEqual(24)
})
test('the list on a page to read leads to its parts', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await open(page, '#/profile/rome')
  const list = page.getByRole('navigation', { name: 'On this page' }),
    to = list.getByRole('button', { name: 'How people lived' })
  await to.click()
  await expect(to).toHaveAttribute('aria-current', 'true')
  await expect(
    page.getByRole('heading', { name: 'How people lived' }),
  ).toBeInViewport({ ratio: 1 })
  // It stays beside the reader until the end.
  await expect(list).toBeInViewport({ ratio: 0.99 })
  await page.setViewportSize({ width: 393, height: 751 })
  await page.evaluate(() => scrollTo(0, 0))
  await page.locator('details summary').click()
  await page
    .locator('details')
    .getByRole('button', { name: 'Key dates' })
    .click()
  await expect(page.locator('details')).not.toHaveAttribute('open')
  await expect(page.getByRole('heading', { name: 'Key dates' })).toBeInViewport(
    { ratio: 1 },
  )
})
test('the still map of a civilization changes with its dates', async ({
  page,
}) => {
  await open(page, '#/profile/rome')
  const map = page.locator('.lie'),
    shape = () => map.locator('path').getAttribute('d')
  await expect(map.getByRole('button', { name: '117 CE' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const wide = await shape()
  await map.getByRole('button', { name: '500 BCE' }).click()
  await expect(map.locator('figcaption')).toContainText('500 BCE')
  expect(await shape()).not.toBe(wide)
  await map.getByRole('link', { name: 'Open this map on the globe' }).click()
  await expect(page).toHaveURL(/#\/at\/-500\/\d+$/)
})
test('read more on an event opens the whole story', async ({ page }) => {
  await open(page, '#/at/1914?event=sarajevo')
  await mapped(page)
  await page
    .locator('.panel')
    .getByRole('link', { name: 'Read more', exact: true })
    .click()
  await expect(page).toHaveURL(/#\/event\/sarajevo$/)
  await expect(page.locator('h1')).toHaveText(
    'Franz Ferdinand’s murder sparks a world war',
  )
  for (const name of ['What led to it', 'What happened', 'What came of it'])
    await expect(page.getByRole('heading', { name })).toBeAttached()
  await expect(page.locator('.sheet-of img')).toHaveJSProperty(
    'naturalWidth',
    960,
  )
  await page.locator('.on-to a').last().click()
  await expect(page.locator('h1')).not.toHaveText(/^Franz/)
  expect(await page.evaluate(() => scrollY)).toBe(0)
})
test('read more on a civilization opens the whole story', async ({ page }) => {
  const [year, code] = profiles.find((p) => p.id === 'inca')!.maps[0]
  await open(page, `#/at/${year}/${code}`)
  await mapped(page)
  await page
    .locator('.panel')
    .getByRole('link', { name: 'Read more', exact: true })
    .click()
  await expect(page).toHaveURL(/#\/profile\/inca$/)
  await expect(
    page.getByRole('heading', { name: 'How people lived' }),
  ).toBeAttached()
})
test('an object leads to its people and to what happened then', async ({
  page,
}) => {
  await open(page, '#/at/117')
  await mapped(page)
  await page.locator('.relic .one').click()
  const panel = page.locator('.panel')
  await expect(
    panel.getByRole('heading', { name: 'What was happening then' }),
  ).toBeVisible()
  await expect(panel.locator('.list a[href^="#/event/"]')).toHaveCount(3)
  await panel.getByRole('link', { name: /^Read about/ }).click()
  await expect(page).toHaveURL(/#\/profile\/\w+$/)
})
test('every event opens as a page of its own', async ({ page }) => {
  test.setTimeout(400_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page, '#/explore')
  for (const m of moments) {
    await page.evaluate((id) => (location.hash = '#/event/' + id), m.id)
    await expect(page.locator('h1')).toHaveText(m.title)
    await expect(
      page.getByRole('heading', { name: 'What led to it' }),
    ).toBeAttached()
  }
  expect(errors).toEqual([])
})
