import { expect, test } from '@playwright/test'
import { mapped, open } from './open.ts'

test.beforeEach(async ({ page }) => {
  await open(page, '#/at/1200')
  await mapped(page)
  await page.keyboard.press('/')
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible()
})
const box = 'Search events, places, people and years'
test('finds a story', async ({ page }) => {
  await page.getByLabel(box).fill('inca')
  await page
    .getByRole('dialog')
    .getByRole('link', { name: /^Inca/ })
    .first()
    .click()
  await expect(page).toHaveURL(/#\/profile\/inca$/)
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeHidden()
})
test('takes a year to the closest survey', async ({ page }) => {
  await page.getByLabel(box).fill('480 bce')
  await page.getByLabel(box).press('Enter')
  await expect(page).toHaveURL(/#\/at\/-500$/)
})
test('turns the globe to a continent', async ({ page }) => {
  await page.getByLabel(box).fill('south america')
  await page.getByLabel(box).press('Enter')
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeHidden()
  await expect(page).toHaveURL(/#\/at\/1200$/)
})
test('says when nothing matches, and Escape gives focus back', async ({
  page,
}) => {
  await page.getByLabel(box).fill('zzzz')
  await expect(page.getByText('Nothing here matches')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeHidden()
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Search', exact: true }),
  ).toBeFocused()
})
test('takes what was typed even when Enter comes at once', async ({ page }) => {
  await page.getByLabel(box).pressSequentially('songhai')
  await page.getByLabel(box).press('Enter')
  await expect(page).toHaveURL(/#\/profile\/songhai$/)
})
test('reads names without their accents, and years with AD', async ({
  page,
}) => {
  const first = page.getByRole('dialog').getByRole('listitem').first()
  await page.getByLabel(box).fill('gdansk')
  await expect(first).toContainText('Gdańsk')
  await page.getByLabel(box).fill('AD 100')
  await expect(first).toContainText('100 CE')
  await page.getByLabel(box).fill('?')
  await expect(page.getByText('Nothing here matches')).toBeVisible()
})
test('finds an event by the name people know it by', async ({ page }) => {
  await page.getByLabel(box).fill('ww2')
  await page.getByLabel(box).press('Enter')
  await expect(page).toHaveURL(/event=ww2$/)
})
test('finds events whose title does not carry their usual name', async ({
  page,
}) => {
  const first = page.getByRole('dialog').getByRole('listitem').first()
  for (const [word, title] of [
    ['cuban missile', 'Kennedy and Khrushchev avoid a nuclear war'],
    ['industrial revolution', 'James Watt transforms the steam engine'],
    ['norse', 'Vikings are the first Europeans in America'],
    ['magellan', 'Magellan’s crew is first to circle the world'],
    ['light bulb', 'Edison lights up the night'],
    ['simon bolivar', 'Bolívar’s armies free South America'],
    ['tajmahal', 'Shah Jahan builds the Taj Mahal for Mumtaz'],
    ['first world war', 'Franz Ferdinand’s murder sparks a world war'],
    ['russian revolution', 'Lenin’s Bolsheviks seize power in Russia'],
  ]) {
    await page.getByLabel(box).fill(word)
    await expect(first).toContainText(title)
  }
})
test('lists the events of a year', async ({ page }) => {
  await page.getByLabel(box).fill('1945')
  await expect(
    page.getByRole('dialog').getByRole('link', { name: /1945\sCE ·/ }),
  ).toHaveCount(3)
})
test('finds pages, games and objects too', async ({ page }) => {
  const dialog = page.getByRole('dialog', { name: 'Search' }),
    first = dialog.getByRole('listitem').first()
  for (const [word, name] of [
    ['tours', 'Tours'],
    ['population', 'World in numbers'],
    ['cities', 'Cities'],
    ['quiz', 'Which'],
    ['medieval', 'Medieval world'],
  ]) {
    await page.getByLabel(box).fill(word)
    await expect(dialog.getByRole('link', { name }).first()).toBeVisible()
  }
  await page.getByLabel(box).fill('rosetta')
  await expect(first).toContainText('Rosetta Stone')
  await page.getByLabel(box).press('Enter')
  await expect(page).toHaveURL(/#\/at\/.+\?thing=/)
  await expect(page.locator('.panel h2')).toHaveText('Rosetta Stone')
})
