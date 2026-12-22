import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const menu = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const section = (page: Page, name: string) =>
  menu(page).getByText(name, { exact: true })
const pages = [
  ['#/library', 'Library'],
  ['#/profile/ottoman', 'Library'],
  ['#/archive', 'Library'],
  ['#/discover', 'Stories'],
  ['#/compare', 'Compare'],
  ['#/study/world/WLD/2019', 'Data'],
]

test('menu links sections directly and keeps the atlas year', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Show 1914', { exact: true }).click()
  await expect(page.locator('canvas.political')).toBeVisible()
  await section(page, 'Library').click()
  await expect(page.locator('.reader h1')).toHaveText('Directory')
  await section(page, 'Compare').click()
  await expect(page.getByLabel('Left year')).toHaveValue('1914 CE')
  await section(page, 'Stories').click()
  await expect(page.locator('.dsHero')).toContainText(
    'slopes and water guided builders',
  )
  await section(page, 'Data').click()
  await expect(page).toHaveURL(/study\/world\/WLD\/1914/)
  await section(page, 'Map').click()
  await expect(page.locator('.reader')).toHaveCount(0)
  await expect(page.locator('.dateButton')).toContainText('1914')
})

test('every address marks its section and shares one page bar', async ({
  page,
}) => {
  for (const [hash, name] of pages) {
    await page.goto('/' + hash)
    await expect(menu(page).locator('[aria-current]')).toHaveText(name)
    await expect(page.locator('.pageBar .pageTitle')).toHaveText(name)
    await expect(page.locator('.pageTabs [aria-current]')).toHaveCount(1)
  }
})

test('search, saved places and directory results leave a page for the map', async ({
  page,
}) => {
  await page.goto('/#/archive')
  await expect(page.getByLabel('Search archive')).toBeVisible()
  // A slash typed into a page's own field stays in that field.
  await page.getByLabel('Search archive').press('/')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page.getByTitle('Search places').click()
  await page.locator('dialog input').fill('asia')
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(page.locator('.reader')).toHaveCount(0)
  await expect(page.locator('aside h1')).toHaveText('Asia')
  await expect(page.locator('.viewport')).toBeFocused()
  await page.getByText('Save place', { exact: true }).click()

  await page.goto('/#/discover')
  await page.getByTitle('Saved places').click()
  await page.locator('dialog').getByText('Asia').click()
  await expect(page.locator('aside h1')).toHaveText('Asia')

  await section(page, 'Library').click()
  await page.getByLabel('Filter the directory').fill('Constantinople')
  await page.locator('.result').first().click()
  await expect(page.locator('.reader')).toHaveCount(0)
  await expect(page.locator('aside h1')).toHaveText('Constantinople')
})

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [740, 360],
  [820, 1100],
  [1100, 800],
  [1440, 900],
]) {
  test(`menu fits without covering content ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    for (const [hash] of [['']].concat(pages)) {
      await page.goto('/' + hash)
      const main = page.locator(hash ? '.reader' : '.atlas')
      await expect(main).toBeVisible()
      const area = (await main.boundingBox())!
      const phone = width <= 760 && height > 510
      const top = (await page.locator('header').boundingBox())!
      expect(area.y).toBeCloseTo(top.height, 0)
      const nav = (await menu(page).boundingBox())!
      expect(area.y + area.height).toBeCloseTo(phone ? nav.y : height, 0)
      for (const item of await menu(page).locator('a, button').all()) {
        const box = (await item.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(width)
        expect(box.height).toBeGreaterThanOrEqual(44)
      }
      expect(
        await page
          .locator('header')
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBeTruthy()
    }
  })
}

for (const width of [390, 1440])
  test(`library and shared bars are accessible ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    for (const hash of ['#/library', '#/compare', '#/discover']) {
      await page.goto('/' + hash)
      await expect(page.locator('.pageBar')).toBeVisible()
      await expect(page.getByText(/^(Opening|Loading)/)).toHaveCount(0)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(violations).toEqual([])
    }
  })
