import { test, expect } from '@playwright/test'
import { clio, resolve } from '../src/dates.ts'
import { profiles } from '../src/library/records.ts'
import maps from '../src/library/maps.json' with { type: 'json' }
test('all new dated selections load with their own feature inventory and visible relief', async ({
  page: p,
}) => {
  test.setTimeout(150000)
  await p.goto('/')
  expect(clio).toHaveLength(29)
  for (const year of clio) {
    await p
      .getByLabel('Show ' + year, { exact: true })
      .evaluate((b: HTMLButtonElement) => b.click())
    await expect(p.locator('.politicalBody .mapLegend')).toContainText(
      'Group or culture',
    )
    await expect(p.locator('.territories button:not(.skip)')).toHaveCount(
      maps.find((m) => m.id === 'clio-' + year)!.count,
    )
    await expect(p.locator('.politicalBody small').first()).toContainText(
      Math.abs(year) + (year < 0 ? ' BCE' : ' CE'),
    )
    await expect(p.locator('canvas.political')).toBeVisible()
  }
  expect(resolve(1251)).toBeUndefined()
})
test('grouped areas retain their status and lead to the right profile', async ({
  page: p,
}) => {
  await p.goto('/')
  await p.getByLabel('Show -3000', { exact: true }).click()
  await p
    .locator('.territories')
    .getByText('Indus Valley Civilization', { exact: true })
    .click()
  await expect(p.locator('aside')).toContainText('Cultural extent')
  await p.getByText('View full profile').click()
  await expect(p.locator('.reader')).toContainText(
    'Approximate regional extent',
  )
  await p.reload()
  await expect(p.locator('.spread h1')).toContainText('Indus Valley')
  expect(profiles.length).toBeGreaterThanOrEqual(80)
})
test('site observations and intra-year captions survive deep links', async ({
  page: p,
}) => {
  await p.goto('/#/compare?tab=places&place=site-nan&x=1350')
  await expect(p.locator('.cpRail')).toContainText('1450')
  await expect(p.locator('.cpScenes img').first()).toBeVisible()
  await p.goto('/#/compare?tab=photos&pair=larsen-b&split=1100')
  await expect(p.getByLabel('Image divider')).toHaveValue('99')
  await expect(p.locator('.cpPhoto').first()).toContainText('2002-01-31')
  await p.getByLabel('Image pair').selectOption('paris-tower')
  await expect(p.getByLabel('Image divider')).toHaveCount(0)
  await p.goBack()
  await expect(p.getByLabel('Image divider')).toHaveValue('99')
})
