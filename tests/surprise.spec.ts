import { expect, test } from '@playwright/test'
import { mapped, open } from './open.ts'

const roll = 'Surprise me'
test('each roll brings something new, and Back returns to the last one', async ({
  page,
}) => {
  await open(page, '#/about')
  await page.getByRole('button', { name: roll }).click()
  const seen: string[] = []
  for (let i = 1; i <= 6; i++) {
    await expect(page).toHaveURL(/#\/surprise\/(event|thing|people)\/.+/)
    await expect(page.locator('.again')).toContainText(`${i} of 348 found`)
    await expect(page.locator('h1')).not.toBeEmpty()
    seen.push(page.url())
    if (i < 6)
      await page.getByRole('button', { name: 'Another surprise' }).click()
  }
  expect(new Set(seen).size).toBe(6)
  await page.goBack()
  await expect(page).toHaveURL(seen[4])
  await page.keyboard.press('ArrowRight')
  await expect(page).not.toHaveURL(seen[4])
})
test('a surprise tells its story and stands on the globe', async ({ page }) => {
  await open(page, '#/surprise/event/constantinople')
  const main = page.locator('main')
  await expect(page.locator('h1')).toHaveText(
    'Constantinople falls to the Ottomans',
  )
  await expect(main).toContainText('29 May 1453 CE')
  await expect(main).toContainText('Mehmed II')
  await expect(main).toContainText('Sources:')
  await expect(main).toContainText('Picture:')
  await page.getByRole('link', { name: 'See it on the globe' }).click()
  await mapped(page)
  await expect(page.locator('.panel h2')).toContainText('Constantinople')
  // A people without a map of its own has a story all the same.
  await page.goto('/#/surprise/people/rapa')
  await expect(page.locator('h1')).toHaveText('Rapa Nui monument builders')
  await expect(
    page.getByRole('link', { name: 'See it on the globe' }),
  ).toHaveCount(0)
  await page.getByRole('link', { name: 'Read the whole story' }).click()
  await expect(page).toHaveURL(/#\/profile\/rapa$/)
})
test('what was found is counted in this browser and can start over', async ({
  page,
}) => {
  await open(page, '#/at/1500?event=columbus')
  await mapped(page)
  await expect(page.locator('.panel h2')).toHaveText(/Columbus/)
  await page.goto('/#/surprise/thing/met-544227')
  await expect(page.locator('.again')).toContainText('2 of 348 found')
  await page.reload()
  await expect(page.locator('.again')).toContainText('2 of 348 found')
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(page.locator('.again')).toContainText('0 of 348 found')
})
test('the first surprise of a day is what happened on it', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 4, 29, 12))
  await open(page, '#/about')
  await page.getByRole('button', { name: roll }).click()
  await expect(page).toHaveURL(/#\/surprise\/event\/constantinople$/)
  await expect(page.locator('main')).toContainText('On this day')
  await page.getByRole('button', { name: 'Another surprise' }).click()
  await expect(page).not.toHaveURL(/constantinople/)
})
test('a surprise says when it is unknown or its story does not come', async ({
  page,
}) => {
  await open(page, '#/surprise/event/nonsense')
  await expect(page.locator('h1')).toHaveText('Nothing here')
  let block = true
  await page.route('**/library/mali.json', (r) =>
    block ? r.abort() : r.continue(),
  )
  await page.goto('/#/surprise/people/mali')
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('did not load')
  block = false
  await alert.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('main')).toContainText('gold-producing')
})
