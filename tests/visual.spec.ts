/// <reference lib="dom" />
import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
async function check(page: Page) {
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  )
}
test('archive filters combine, clear and persist across a profile visit', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await page.getByRole('link', { name: 'Visual archive', exact: true }).click()
  await expect(page.locator('.plates button')).toHaveCount(18)
  await page.getByText('Show more works').click()
  await expect(page.locator('.plates button')).toHaveCount(36)
  for (const [k, v] of [
    ['Country or civilization', 'mali'],
    ['Profile era', 'Medieval'],
    ['Subject', '4'],
    ['Region', 'Africa'],
    ['Image type', 'Map'],
  ])
    await page.getByLabel(k, { exact: true }).selectOption(v)
  await page.getByLabel('Search archive').fill('wrong place')
  await expect(page.getByText(/No matches. Try/)).toBeVisible()
  await page.getByLabel('Search archive').fill('musa')
  await expect(page.locator('.plates button')).toHaveCount(1)
  await page.locator('.plates button').click()
  await page.locator('.toProfile').click()
  await expect(page.locator('.spread h1')).toHaveText('Mali Empire')
  await page.goBack()
  await expect(page.getByLabel('Search archive')).toHaveValue('musa')
  await page.getByText('Clear filters').click()
  await expect(page.locator('.plates button')).toHaveCount(18)
})
for (const width of [390, 820, 1440])
  test(
    'responsive image viewing, focus, keyboard and credit ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/#/archive')
      const trigger = page.locator('.plateItem').first()
      await trigger.focus()
      await check(page)
      await page.keyboard.press('Enter')
      await expect(page.locator('.mount img')).toBeVisible()
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('.exhibit h2')).toContainText('Mansa Musa')
      await page.locator('.lightbox summary').click()
      await expect(page.locator('.lightbox details a').first()).toHaveAttribute(
        'href',
        /commons.wikimedia/,
      )
      await check(page)
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      await expect(page.locator('.lightbox')).toHaveCount(0)
      expect(
        await page
          .locator('.archive')
          .evaluate((e) => e.scrollWidth - e.clientWidth),
      ).toBeLessThan(2)
    },
  )
test('manifest retry, failed images keep identification', async ({ page }) => {
  await page.route('**/visual/index.bin', (route) => route.abort(), {
    times: 1,
  })
  await page.route('**/visual/*.webp', (route) => route.abort())
  await page.goto('/#/archive')
  await page.getByText('Collection unavailable · Retry').click()
  await expect(page.locator('.plateItem .artMissing').first()).toContainText(
    'Giza',
  )
})
test('illustrated event, related viewer and profile collection link', async ({
  page,
}) => {
  await page.goto('/#/profile/ottoman')
  await page.locator('.storyTrail a').click()
  await page.locator('.piece.timeline button').click()
  await expect(page.locator('.artMeta')).toContainText('1453 CE')
  await page.locator('dialog .mini button').first().click()
  await expect(page.locator('.exhibit h2')).not.toHaveText('The siege of 1453')
  await page.keyboard.press('Escape')
  await page.locator('.collectionLink').click()
  await expect(page.locator('.plates button')).toHaveCount(16)
})
test('year-specific World and event layer illustrations', async ({ page }) => {
  await page.goto('/#/study/world/WLD/2019')
  await expect(page.locator('.piece.world .artLabel')).toContainText('2019')
  await page.getByText('Return to map').click()
  await page.getByTitle('Map layers').click()
  await page.locator('.themes').getByText('Events', { exact: true }).click()
  await page.locator('.jumps').getByText('1324').click()
  await page.getByTitle('Browse layer features').click()
  await page.locator('.featureRow').click()
  await expect(page.locator('.featurePanel .artLabel')).toContainText('1375')
})
test('all profile galleries deliver decodable art and credits', async ({
  page,
}) => {
  test.setTimeout(180000)
  const { default: profiles } = await import('../src/library/profiles.json', {
    with: { type: 'json' },
  })
  await page.goto('/')
  for (const p of profiles) {
    await page.evaluate((id) => {
      location.hash = '/profile/' + id
    }, p.id)
    await expect(page.locator('.spread h1')).toHaveText(p.name)
    const hero = page.locator('.piece.profile .plateItem')
    await hero
      .locator('img')
      .evaluate((image: HTMLImageElement) => image.decode())
    await hero.click()
    await page.locator('.lightbox summary').click()
    await expect(page.locator('.lightbox details a').first()).toHaveAttribute(
      'href',
      /^https:/,
    )
    await page.keyboard.press('Escape')
    await expect(page.locator('.lightbox')).toHaveCount(0)
  }
})
