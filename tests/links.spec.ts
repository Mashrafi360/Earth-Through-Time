import { expect, test } from '@playwright/test'
import { stops } from '../src/discover/routes.ts'
import { profiles } from '../src/library/records.ts'
import { within } from '../src/dates.ts'
import { open } from './open.ts'

// Links people may have saved from earlier versions of the atlas.
for (const [from, to] of [
  [
    '#/compare?tab=stats&m=SP.POP.TOTL&a=IND&b=CHN',
    /#\/numbers\/SP\.POP\.TOTL\/IND.*with=CHN/,
  ],
  ['#/compare?tab=empires&a=rome', /#\/profile\/rome/],
  ['#/study/world/WLD/1960', /#\/study\//],
  ['#/archive?entity=rome', /#\/archive/],
  ['#/archive?category=3', /category=3/],
  ['#/compare?tab=photos&pair=nonsense', /tab=photos/],
  ['#/profile/nobody', /nobody/],
  ['#/nowhere', /nowhere|#\//],
  ['#/constructor', /constructor|#\//],
  ['#/archive?work=nonsense', /#\/archive/],
  ['#/ages', /#\/ages/],
  ['#/ages?y=1600', /#\/ages/],
  ['#/library', /#\/library/],
  ['#/study/SP.DYN.LE00.IN/KEN/2000', /KEN/],
  ['#/time/nonsense', /nonsense/],
  ['#/play/nonsense', /nonsense/],
  ['#/tours?path=nonsense', /#\/tours/],
  ['#/discover?path=nonsense', /#\/discover/],
  ['#/at/1500?event=nonsense', /#\/at\/1500/],
] as const)
  test(`${from} still leads somewhere`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await open(page, from)
    await expect(page).toHaveURL(to)
    await expect(page.locator('h1').first()).toBeVisible()
    expect(errors).toEqual([])
  })
test('the chapters of the old timeline open as pages', async ({ page }) => {
  for (const [from, title] of [
    ['#/ages?y=1600', 'Exploration'],
    ['#/ages?p=wars', 'World wars'],
    ['#/ages', 'Times'],
  ]) {
    await open(page, from)
    await expect(page.locator('h1')).toHaveText(title)
  }
})
test('every story opens under its own name', async ({ page }) => {
  test.setTimeout(400_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page, '#/people')
  for (const p of profiles) {
    await page.evaluate((id) => (location.hash = '#/profile/' + id), p.id)
    await expect(page.locator('h1')).toHaveText(p.name)
  }
  expect(errors).toEqual([])
})
test('every stop opens with its record', async ({ page }) => {
  test.setTimeout(400_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page, '#/tours')
  for (const s of stops) {
    await page.evaluate((id) => (location.hash = '#/tours?item=' + id), s.id)
    await expect(page.locator('#main')).toContainText(s.title)
    // The date ends the line with the place.
    await expect(page.locator('.where')).toContainText(within(s.date))
  }
  expect(errors).toEqual([])
})
