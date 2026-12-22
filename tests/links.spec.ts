import { expect, test } from '@playwright/test'
import { stops } from '../src/discover/routes.ts'
import { profiles } from '../src/library/records.ts'
import { open } from './open.ts'

// Links people may have saved from earlier versions of the atlas.
for (const [from, to] of [
  [
    '#/compare?tab=stats&m=SP.POP.TOTL&a=IND&b=CHN',
    /#\/study\/SP\.POP\.TOTL\/IND.*with=CHN/,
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
  ['#/ages?y=1600', /#\/ages/],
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
test('every story opens under its own name', async ({ page }) => {
  test.setTimeout(400_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page, '#/ages')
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
  await open(page, '#/discover')
  for (const s of stops) {
    await page.evaluate((id) => (location.hash = '#/discover?item=' + id), s.id)
    await expect(page.locator('#main')).toContainText(s.title)
    await expect(page.locator('#main')).toContainText(s.date)
  }
  expect(errors).toEqual([])
})
