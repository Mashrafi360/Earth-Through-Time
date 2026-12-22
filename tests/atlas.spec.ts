import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { home, project, move, wrap } from '../src/camera.ts'
import { search } from '../src/places.ts'
test('projection, zoom limits and search', () => {
  const view = project(home, 960, 600)
  expect(wrap(-190)).toBe(170)
  expect(move(view, 0, 0, 9).zoom).toBe(6)
  expect(move(view, 0, 0, 0.5).zoom).toBe(1)
  expect(search('australia')[0].name).toBe('Oceania')
  expect(search('america')).toHaveLength(2)
})
for (const [width, height] of [
  [1440, 900],
  [820, 1024],
  [390, 844],
  [320, 568],
]) {
  test('layout and automated accessibility ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.status')).toHaveCount(0)
    await expect(page.locator('.viewport')).toBeVisible()
    expect(
      await page
        .locator('header')
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBeTruthy()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
    ).toEqual([])
  })
}
test('map drag, keyboard, wheel, layers, focus mode and selection', async ({
  page,
}) => {
  await page.goto('/')
  const sheet = page.locator('.sheet')
  const style = () => sheet.getAttribute('style')
  const initial = await style()
  await page.mouse.move(440, 430)
  await page.mouse.down()
  await page.mouse.move(300, 400, { steps: 5 })
  await page.mouse.up()
  await expect.poll(style).not.toEqual(initial)
  await page.mouse.wheel(0, -180)
  await expect(page.getByTitle('Zoom out')).toBeEnabled()
  await page.locator('.viewport').press('Home')
  await expect.poll(style).toEqual(initial)
  await page.keyboard.press('ArrowRight')
  await expect.poll(style).not.toEqual(initial)
  await page.getByTitle('Zoom in').click()
  await page.getByTitle('Zoom out').click()
  await page.getByTitle('Reset world view').click()
  await page.getByTitle('Map layers').click()
  await page.getByLabel('Coordinate grid').uncheck()
  await expect(page.locator('.grid')).toHaveCount(0)
  await page.getByTitle('Close layers').click()
  await page.locator('.label', { hasText: 'Africa' }).click()
  await expect(page.locator('h1')).toHaveText('Africa')
  await page.getByTitle('Focus mode').click()
  await expect(page.locator('header')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.locator('header')).toBeVisible()
  await page.getByTitle('Close geographic index').click()
  await page.getByTitle('Open geographic index').click()
  await expect(page.locator('aside')).toBeVisible()
})
test('keyboard search, saved places, navigation and dialogs', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.search')).toBeVisible()
  await page.keyboard.press('/')
  await expect(page.locator('dialog input')).toBeFocused()
  await page.keyboard.type('XYZ')
  await expect(page.getByText(/No matching/)).toBeVisible()
  await page.locator('dialog input').fill('asia')
  await page.keyboard.press('Enter')
  await page.getByText('Save place', { exact: true }).click()
  await page.reload()
  await page.getByTitle('Saved places').click()
  await page.locator('dialog').getByText('Asia').click()
  await page.getByText('Remove from saved').click()
  await page.getByRole('button', { name: 'Map', exact: true }).click()
  await page.getByText('Oceans', { exact: true }).click()
  await page.locator('aside').getByText('Indian Ocean').click()
  await page.getByTitle('Atlas guide').click()
  await page.getByText('Map source & legend').click()
  await expect(page.locator('dialog')).toContainText('Public domain')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Timeline', exact: true }).click()
  await expect(page.locator('dialog')).toContainText('scale marks')
})
test('mobile touch and reduced motion', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await page.goto('/')
  await expect(page.locator('.label').first()).toHaveCSS(
    'transition-duration',
    '0s',
  )
  await page.locator('.mobileIndex').tap()
  await page.locator('aside').getByText('Europe').tap()
  await page.locator('.mobileIndex').tap()
  await expect(page.locator('h1')).toHaveText('Europe')
  await page.getByTitle('Close geographic index').tap()
  await page.getByTitle('Zoom in').tap()
})
test('loading and raster failure', async ({ page }) => {
  let release!: () => void
  const wait = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/earth.webp', async (route) => {
    await wait
    await route.abort()
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('status')).toContainText('Loading')
  release()
  await expect(page.getByRole('status')).toContainText('Showing overview')
  await page.route('**/overview.webp', (route) => route.abort())
  await page.reload()
  await expect(page.getByRole('status')).toContainText('Map unavailable')
})
import { audit } from '../src/data/audit.ts'
import { categories, historyData } from '../src/data/history.ts'
test('coverage distinguishes an empty collection from substantiated coverage', () => {
  expect(audit(historyData).categoriesWithoutEvidence).toHaveLength(15)
  const result = audit({
    ...historyData,
    coverage: [
      {
        entity: 'fixture',
        period: { start: 0, end: -1, precision: 'exact' },
        category: categories[0],
        status: 'verified',
        records: [],
        notes: '',
        needsVisual: true,
      },
    ],
  })
  expect(result.issues).toHaveLength(3)
})
test('text and focus palette contrast on paper and label halos', () => {
  const luminance = (hex: string) =>
    hex.match(/../g)!.reduce((sum, n, i) => {
      const x = parseInt(n, 16) / 255
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
      )
    }, 0)
  for (const [foreground, background] of [
    ['29382e', 'f9f5ea'],
    ['904329', 'f9f5ea'],
    ['524f44', 'f9f5ea'],
    ['605f54', 'eee9dc'],
    ['27291e', 'fff6d1'],
    ['244552', 'e5f6ee'],
    ['873d1b', 'f9f5ea'],
  ]) {
    expect(
      (luminance(background) + 0.05) / (luminance(foreground) + 0.05),
    ).toBeGreaterThan(4.5)
  }
})
