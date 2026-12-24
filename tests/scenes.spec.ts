import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { open, scenes, watch } from './open.ts'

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
