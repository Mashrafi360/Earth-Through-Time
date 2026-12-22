import { test, expect, type Page } from '@playwright/test'

async function capture(page: Page, name: string) {
  if (!process.env.ATLAS_CAPTURES) return
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      Array.from(document.images)
        .filter(
          (i) => i.clientWidth && i.getBoundingClientRect().top < innerHeight,
        )
        .map((i) => i.decode()),
    )
    await new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
    )
  })
  await page.screenshot({
    path:
      process.env.ATLAS_CAPTURES +
      '/' +
      page.viewportSize()!.width +
      '-' +
      name +
      '.png',
  })
}
test.use({ hasTouch: true, reducedMotion: 'reduce' })
for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 900],
]) {
  test(
    'readable surveys and expandable evidence ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const mobile = width < 760
      if (mobile)
        expect(
          (await page.locator('main').boundingBox())!.height,
        ).toBeGreaterThan(650)
      await page.getByLabel('Show -3000', { exact: true }).tap()
      await expect(page.locator('canvas.political')).toBeVisible()
      await capture(page, 'survey')
      if (mobile) await page.locator('.mobileIndex').tap()
      await page
        .locator('.territories')
        .getByText('Indus Valley Civilization', { exact: true })
        .tap()
      await expect(page.locator('.boundaryNote')).toContainText(
        'precision varies',
      )
      await expect(page.locator('.teaser img').first()).toBeAttached()
      await capture(page, 'selected')
      await page.locator('.recordDetails summary').press('Enter')
      await expect(page.locator('.recordDetails p')).toBeVisible()
      await page.getByText('View full profile').click()
      await expect(page.locator('.topics')).toBeVisible()
      await capture(page, 'profile')
      await page.goto('/#/discover?item=brick')
      await expect(page.locator('.dsFrame img')).toBeVisible()
      const toggle = page.getByRole('button', { name: 'Read the story' })
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await capture(page, 'discovery')
      await toggle.press('Enter')
      await expect(page.getByText(/Roads and reservoirs/)).toBeVisible()
      await page.getByRole('button', { name: 'Show less' }).tap()
      await expect(page.getByText(/Roads and reservoirs/)).toBeHidden()
    },
  )
}
test('valid swipe state and modern selection survive Compare navigation', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.switchMap').click()
  await expect(page.locator('.reference')).toContainText('5.1.1')
  await page.getByRole('link', { name: 'Compare', exact: true }).click()
  await expect(page.getByLabel('Left year')).toHaveValue('Modern')
  await page.goto('/#/compare?tab=maps&view=swipe&split=1000')
  const split = page.getByLabel('Map divider')
  await expect(split).toHaveValue('95')
  await expect(page.locator('.cpSwipe')).toHaveAttribute('style', /95%/)
  await page.goto('/#/compare?tab=maps&view=swipe&split=28')
  await expect(split).toHaveValue('28')
  await split.press('ArrowRight')
  await expect(split).toHaveValue('29')
  await page.goBack()
  await expect(split).toHaveValue('95')
})
test('search follows an indicator with Enter and clears between visits', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByTitle('Search places')).toBeVisible()
  await page.keyboard.press('/')
  const input = page.locator('dialog input').first()
  await input.fill('SP.POP.TOTL')
  await expect(page.locator('.indexedHit').first()).toBeVisible()
  await input.press('Enter')
  await expect(page).toHaveURL(/study\/SP.POP.TOTL/)
  await page.goBack()
  await page.keyboard.press('/')
  await expect(input).toHaveValue('')
})

test('slow catalogue keeps keyboard focus and the first search text', async ({
  page,
}) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/Catalogue-*.js', async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/')
  await expect(page.getByTitle('Search places')).toBeVisible()
  await page.keyboard.press('/')
  try {
    await expect(page.getByText('Loading historical index…')).toBeVisible()
    await expect(page.locator('dialog input').first()).toBeFocused()
    await page.keyboard.type('Ottoman Empire')
  } finally {
    release()
  }
  await expect(
    page
      .locator('.library .result')
      .filter({ hasText: 'Ottoman Empire' })
      .first(),
  ).toBeVisible()
})
