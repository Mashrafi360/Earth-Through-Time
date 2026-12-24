import { expect, test } from '@playwright/test'
import { open } from './open.ts'

test('a story is told from its record and links its sources', async ({
  page,
}) => {
  await open(page, '#/profile/mali')
  await expect(page.locator('h1')).toHaveText('Mali Empire')
  await expect
    .poll(() => page.locator('main a[href^="https://"]').count())
    .toBeGreaterThan(3)
  // Encyclopedia pages go by their title.
  await expect(
    page.getByRole('link', { name: 'Mansa Musa (Wikipedia)' }),
  ).toBeVisible()
})
test('an event of two societies has the same title on both pages', async ({
  page,
}) => {
  for (const id of ['ottoman', 'byzantine']) {
    await open(page, '#/profile/' + id)
    await expect(
      page.getByRole('heading', {
        name: 'Constantinople falls to the Ottomans',
      }),
    ).toBeVisible()
  }
})
test('a story that fails to load offers another try', async ({ page }) => {
  let block = true
  await page.route('**/library/mali.json', (r) =>
    block ? r.abort() : r.continue(),
  )
  await open(page, '#/profile/mali')
  const alert = page.getByRole('alert').first()
  await expect(alert).toBeVisible()
  block = false
  await alert.getByRole('button').click()
  await expect(alert).toBeHidden()
})
test('the pictures filter, open large and step with the arrows', async ({
  page,
}) => {
  await open(page, '#/pictures?q=mosque')
  const works = page.locator('main button:has(img), main a:has(img)')
  await expect(works.first()).toBeVisible()
  await works.first().click()
  const box = page.getByRole('dialog').first()
  await expect(box).toBeVisible()
  const first = page.url()
  await page.keyboard.press('ArrowRight')
  await expect(page).not.toHaveURL(first)
  await expect(
    box.getByRole('link', { name: /licen[cs]e|domain|CC/i }).first(),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(box).toBeHidden()
})
test('the pictures page says when nothing matches or nothing loads', async ({
  page,
}) => {
  await open(page, '#/pictures?q=zzzz')
  await expect(page.locator('.empty')).toBeVisible()
  await page.route('**/visual/index.bin', (r) => r.abort())
  await page.reload()
  await expect(page.getByRole('alert')).toBeVisible()
})
test('a measure keeps its gaps and shows the published figure', async ({
  page,
}) => {
  await open(page, '#/numbers/SP.DYN.LE00.IN/KEN/2000')
  const panel = page.locator('.panel')
  await expect(panel).toContainText('Kenya')
  await expect(panel).toContainText('2000')
  await page.getByRole('button', { name: 'All figures' }).click()
  await expect(page.getByRole('table').first()).toBeVisible()
})
test('a measure that fails to load offers another try', async ({ page }) => {
  let block = true
  await page.route('**/series/**', (r) => (block ? r.abort() : r.continue()))
  await open(page, '#/numbers')
  const alert = page.getByRole('alert')
  await expect(alert).toBeVisible()
  block = false
  await alert.getByRole('button').click()
  await expect(page.getByRole('button', { name: 'All figures' })).toBeVisible()
})
test('world population is there as text, with its ranges', async ({ page }) => {
  await open(page, '#/play/alive')
  const table = page.getByRole('table', { name: 'World population by date' })
  await expect(table.getByRole('row')).toHaveCount(48)
  await expect(table.getByRole('row', { name: /^1\sCE/ })).toContainText(
    '170 to 400 million',
  )
})
test('each group of pictures opens in full on request', async ({ page }) => {
  await open(page, '#/pictures')
  await page
    .getByRole('list', { name: 'Which pictures' })
    .getByRole('button', { name: 'Modern world' })
    .click()
  const group = page.locator('.hang'),
    works = group.locator('[data-work]')
  await expect(works).toHaveCount(24)
  await group.getByRole('button', { name: /^Show all/ }).click()
  expect(await works.count()).toBeGreaterThan(28)
  await expect(group.getByRole('button', { name: /^Show all/ })).toHaveCount(0)
})
test('the sources page credits every map and its licence', async ({ page }) => {
  await open(page, '#/about')
  for (const t of [
    'Cliopatria',
    'CShapes',
    'Natural Earth',
    'Ancient World Mapping Center',
    'CC BY-NC-SA 4.0',
    'Commissioner',
  ])
    await expect(page.locator('main')).toContainText(t)
  const r = await page.request.get('/runtime-licenses.txt')
  expect(await r.text()).toContain('Commissioner')
})
test('story titles stay clear of the planet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    for (const id of ['inca', 'teo', 'ottoman', 'macedon', 'chinese']) {
      await open(page, '#/profile/' + id)
      await expect(page.locator('h1')).toBeVisible()
      // How far the widest line reaches into the disc the planet rests in.
      const over = await page.locator('h1').evaluate((h) => {
        const text = document.createRange(),
          r = Math.min(innerWidth, innerHeight) * 0.41 * 0.92,
          x = innerWidth - r - 24,
          y = innerHeight * 0.52
        text.selectNodeContents(h)
        return Math.max(
          ...[...text.getClientRects()].map((b) => {
            const d = Math.abs(y - Math.max(b.top, Math.min(y, b.bottom)))
            return d < r ? b.right - (x - Math.sqrt(r * r - d * d)) : -1
          }),
        )
      })
      expect(over, id + ' at ' + width).toBeLessThan(0)
    }
  }
})
