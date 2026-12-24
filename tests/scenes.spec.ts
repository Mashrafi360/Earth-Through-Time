import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { open, scenes, watch } from './open.ts'
import { inline } from '../src/library/records.ts'

for (const [name, hash, title] of scenes)
  for (const size of ['desktop', 'phone'] as const)
    test(`${name} opens cleanly on a ${size}`, async ({ page }) => {
      if (size === 'phone')
        await page.setViewportSize({ width: 390, height: 844 })
      const bad = watch(page)
      await open(page, hash)
      await expect(page).toHaveTitle(title)
      await expect(page.locator('h1')).toHaveCount(1)
      await page.waitForLoadState('networkidle')
      // Nothing may push the page sideways.
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0)
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(
        axe.violations.map((v) => [
          v.id,
          ...v.nodes.slice(0, 4).map((n) => n.target.join(' ')),
        ]),
      ).toEqual([])
      expect(bad).toEqual([])
    })

for (const [size, width, height] of [
  ['desktop', 1280, 720],
  ['phone', 390, 844],
  ['small phone', 320, 568],
] as const)
  test(`three doors lead everywhere on a ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page, '#/about')
    const doors = page.getByRole('navigation', { name: 'Main' })
    await expect(doors.getByRole('link')).toHaveCount(3)
    for (const name of ['Library', 'Play', 'Map']) {
      await doors.getByRole('link', { name, exact: true }).click()
      await expect(doors.locator('[aria-current]')).toHaveText(name)
    }
  })
test('every page behind a door shows the way back', async ({ page }) => {
  for (const [hash, to, door] of [
    ['#/time/wars', 'Times', 'Library'],
    ['#/numbers', 'Compare', 'Library'],
    ['#/compare?tab=places', 'Civilizations', 'Library'],
    ['#/compare?tab=societies', 'Compare', 'Library'],
    ['#/compare?tab=maps', 'Compare', 'Library'],
    ['#/compare?tab=photos', 'Compare', 'Library'],
    ['#/compare?tab=alive', 'Compare', 'Library'],
    ['#/compare?tab=scale', 'Compare', 'Library'],
    // Where the last two stood before.
    ['#/play/alive', 'Compare', 'Library'],
    ['#/play/scale', 'Compare', 'Library'],
    ['#/profile/rome', 'Civilizations', 'Library'],
    ['#/event/plague', 'Medieval world', 'Library'],
    ['#/play/size', 'Play', 'Play'],
    ['#/play/today', 'Play', 'Play'],
  ]) {
    await open(page, hash)
    await expect(
      page.locator('nav[aria-label="Main"] [aria-current]'),
    ).toHaveText(door)
    await page.locator('.crumb').filter({ hasText: to }).click()
    await expect(page.locator('h1')).toHaveText(to)
    expect(await page.evaluate(() => scrollY)).toBe(0)
  }
})
test('both lives stand out on the page that compares them', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const pair of ['a=qing&b=byzantine', 'a=byzantine&b=qing']) {
    await open(page, '#/compare?tab=societies&' + pair)
    const far = await page.locator('.spans li span').evaluateAll((bars) => {
      const light = (colour: string) => {
          const i = document.createElement('i')
          i.style.color = colour
          document.body.append(i)
          const [r, g, b] = getComputedStyle(i)
            .color.match(/[\d.]+/g)!
            .map(Number)
          i.remove()
          return (r * 0.3 + g * 0.59 + b * 0.11) / 255
        },
        ground = light(
          document.documentElement.style.getPropertyValue('--ground'),
        )
      return bars.map((b) =>
        Math.abs(light(getComputedStyle(b).backgroundColor) - ground),
      )
    })
    expect(far).toHaveLength(2)
    for (const d of far) expect(d).toBeGreaterThan(0.25)
  }
})
test('names stand in a sentence with their article', async ({ page }) => {
  for (const name of [
    'Mongol Empire',
    'United States',
    'People’s Republic of China',
    'Han dynasty',
    'Kingdom of Kush',
  ])
    expect(inline(name)).toBe('the ' + name)
  for (const name of ['Ancient Rome', 'Alexander’s empire', 'India', 'Sumer'])
    expect(inline(name)).toBe(name)
  await open(page, '#/profile/mughal')
  await expect(
    page.getByRole('link', { name: /^Compare the Mughal Empire with / }),
  ).toBeAttached()
})
test('large text leaves the numbers page readable', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await open(page, '#/numbers')
  await expect(page.locator('.numeral.data')).toBeVisible()
  await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
  await expect(async () => {
    const links = (await page.locator('.measure .links').boundingBox())!,
      year = (await page.locator('.numeral.data').boundingBox())!
    expect(year.y + 4).toBeGreaterThan(links.y + links.height)
  }).toPass()
})
test('today is a small word inside a sentence', async ({ page }) => {
  await open(page, '#/profile/usa')
  await expect(page.locator('main')).toContainText('Since then')
  await page
    .getByRole('heading', { name: 'Since then' })
    .scrollIntoViewIfNeeded()
  await page
    .locator('.choices-of')
    .getByRole('button', { name: 'Today' })
    .click()
  await expect(page.locator('.lie figcaption')).toContainText(
    'The land of the United States, today. Map data: Natural Earth',
  )
  await open(page, '#/at/today')
  await expect(page.locator('h1')).toHaveText('The world, today')
})
