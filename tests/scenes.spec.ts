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
      const check = new AxeBuilder({ page })
      // The threads of the loom are thin. Each one is also a full-size link
      // further down the same page, which the guidelines accept.
      if (name === 'Ages') {
        const targets = (sel: string) =>
          page
            .locator(sel)
            .evaluateAll((l) => l.map((a) => a.getAttribute('href')))
        await expect(page.locator('.sizes li svg').first()).toBeVisible()
        const below = new Set(await targets('.sizes a'))
        expect((await targets('.strand')).filter((h) => !below.has(h))).toEqual(
          [],
        )
        check.exclude('.strand')
      }
      const axe = await check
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

test('every section can be reached from the menu', async ({ page }) => {
  await open(page, '#/ages')
  for (const name of [
    'Stories',
    'Gallery',
    'Compare',
    'Measures',
    'Ages',
    'World',
  ]) {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name })
      .click()
    await expect(
      page.locator('nav[aria-label="Main"] [aria-current]'),
    ).toHaveText(name)
  }
})
test('the phone menu opens, leads somewhere and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '#/ages')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await menu.getByRole('link', { name: /Gallery/ }).click()
  await expect(menu).toBeHidden()
  await expect(page).toHaveTitle(/Gallery/)
})
