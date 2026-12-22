import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
async function scan(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([])
}
test('requested year, premodern estimates, zero rejection and map return', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Show 1914').click()
  await page.getByRole('link', { name: 'Data', exact: true }).click()
  await expect(page.locator('.study h1')).toHaveText('1914 CE')
  await expect(page.locator('.study')).toContainText('No population estimate')
  const date = page.getByLabel('Study year')
  await date.fill('0')
  await page.getByText('Show', { exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await date.fill('200 BCE')
  await date.press('Enter')
  await expect(page.locator('.study h1')).toHaveText('200 BCE')
  await expect(page.locator('.study')).toContainText('150–231 million')
  await page.getByText('Return to map').click()
  await expect(page.locator('.reference')).toContainText('1914')
})
test('indicator filtering, missing series, year controls, ranking and chart table', async ({
  page,
}) => {
  await page.goto('/#/study/index/WLD/1914')
  await page.getByLabel('Find an indicator').fill('population, total')
  await page.getByLabel('Filter coverage').selectOption('IND')
  await page.getByLabel('From CE').fill('2010')
  await page.locator('.studyLink').first().click()
  await expect(page.locator('.plot')).toContainText('No observation')
  await page.getByLabel('Study year').fill('2019')
  await page.getByLabel('Study year').press('Enter')
  await expect(page.locator('.bar')).toHaveCount(6)
  await page.getByText('Area fill').click()
  await expect(page.locator('.plot polygon')).toBeVisible()
  await page.getByText(/Data table/).click()
  await expect(page.locator('.plot tbody tr')).toHaveCount(65)
  await expect(page.locator('.marginal')).toContainText('CC BY')
  await scan(page)
})
test('all topics, profile stats and identity separation', async ({ page }) => {
  await page.goto('/#/profile/ottoman')
  await expect(page.locator('.topics option')).toHaveCount(15)
  await page.getByLabel('Profile topic').selectOption('2')
  await expect(page.locator('.topics')).toContainText('No linked evidence')
  await page.goto('/#/profile/bangladesh')
  for (let c = 1; c <= 15; c++)
    await page.getByLabel('Profile topic').selectOption(String(c))
  await page.getByLabel('Profile topic').selectOption('2')
  await expect(page.getByLabel('Inspect observation year')).toHaveAttribute(
    'min',
    '1971',
  )
})
test('mobile overview, scatter, regional aggregates and screen access', async ({
  page,
}) => {
  for (const width of [360, 820]) {
    await page.setViewportSize({ width, height: 840 })
    await page.goto('/#/study/world/WLD/2019')
    await page.getByLabel('Inspect region').selectOption('ECS')
    await expect(page.locator('.study')).toContainText('Europe & Central Asia')
    await expect(page.locator('.split')).toBeVisible()
    expect(
      await page
        .locator('.study')
        .evaluate((n) => n.scrollWidth <= n.clientWidth),
    ).toBeTruthy()
    await scan(page)
    await page.getByLabel('Statistical geography').selectOption('EAS')
    await expect(page.locator('.study small').first()).toContainText(
      'East Asia',
    )
  }
})
test('expanded search, lazy requests and retry', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/series/')) calls.push(r.url())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(calls).toHaveLength(0)
  await page.getByTitle('Search places').click()
  const input = page.locator('dialog input')
  for (const term of [
    'Mimar Sinan',
    'Khmer bridges',
    'Yam relay',
    'GDP per capita',
  ]) {
    await input.fill(term)
    await expect(page.locator('.indexedHit').first()).toBeVisible()
  }
  await page.route('**/series/*.bin', (r) => r.abort(), { times: 1 })
  await page.locator('.indexedHit').first().click()
  await page.getByText('Data unavailable · Retry').click()
  await expect(page.locator('.plot')).toBeVisible()
})
test('connected person search and joint events', async ({ page }) => {
  await page.goto('/')
  await page.getByTitle('Search places').click()
  await page.locator('dialog input').fill('Mansa Musa')
  await page.locator('.indexedHit').first().click()
  await expect(page.getByLabel('Profile topic')).toHaveValue('15')
  await expect(page.locator('.topics')).toContainText('1324')
  await page.goto('/#/study/world/WLD/1848')
  await expect(page.locator('.marginal')).toContainText(
    'Treaty of Guadalupe Hidalgo',
  )
  await expect(page.locator('.marginal a[href="#/profile/usa"]')).toBeVisible()
})
test('profile evidence stays in flow and sources are clickable', async ({
  page,
}) => {
  await page.goto('/#/profile/ghana/13')
  await expect(page.locator('.topics .plot')).toBeVisible()
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const captions = page.locator('.topics .evidenceCaption')
    await expect(captions).toHaveCount(2)
    for (const node of await captions.all()) {
      await expect(node).toHaveCSS('position', 'static')
      expect(
        await node.evaluate(
          (n) =>
            !n.nextElementSibling ||
            n.getBoundingClientRect().bottom <=
              n.nextElementSibling.getBoundingClientRect().top,
        ),
      ).toBeTruthy()
    }
    await captions.last().locator('a').click({ trial: true })
  }
})
