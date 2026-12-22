import { expect, test } from '@playwright/test'
import moments from '../src/time/moments.json' with { type: 'json' }
import { mapped, open, watch } from './open.ts'

test('history plays on arrival and waits once someone starts exploring', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  const year = page.getByRole('slider', { name: 'Year' }),
    before = await year.getAttribute('aria-valuetext')
  await expect(year).not.toHaveAttribute('aria-valuetext', before!, {
    timeout: 40_000,
  })
  await page.getByRole('button', { name: 'Explore the map' }).click()
  await expect(page.getByRole('button', { name: 'Play history' })).toBeVisible()
  await expect(page).toHaveURL(/#\/at\//)
})
test('nothing moves on its own when motion is reduced', async ({ page }) => {
  await open(page)
  await expect(page.getByRole('button', { name: 'Play history' })).toBeVisible()
  const year = page.getByRole('slider', { name: 'Year' }),
    before = await year.getAttribute('aria-valuetext')
  await page.waitForTimeout(6000)
  await expect(year).toHaveAttribute('aria-valuetext', before!)
})
test('the timeline works from the keyboard and names its source', async ({
  page,
}) => {
  await open(page, '#/at/1200')
  await mapped(page)
  const year = page.getByRole('slider', { name: 'Year' })
  await year.focus()
  await year.press('Home')
  await expect(year).toHaveAttribute('aria-valuetext', '3000 BCE, Cliopatria')
  await year.press('End')
  await expect(year).toHaveAttribute('aria-valuetext', /^Today, Natural Earth/)
  await year.press('ArrowLeft')
  await expect(year).toHaveAttribute('aria-valuetext', /^2019.*, CShapes/)
  await expect(page).toHaveURL(/#\/at\/2019$/)
})
test('a year without a survey opens the closest one and says so', async ({
  page,
}) => {
  await open(page, '#/at/1234')
  await mapped(page)
  await expect(page.locator('main [role=status]').first()).toHaveText(
    /^12\d\d CE, \d+ mapped areas, Cliopatria$/,
  )
  await expect(page).toHaveTitle(/^12\d\d CE/)
})
test('a polity can be found in the list, read and closed', async ({ page }) => {
  await open(page, '#/at/1400')
  await mapped(page)
  await page.locator('.survey button').first().click()
  const list = page.getByRole('complementary').or(page.locator('.panel'))
  await list.getByLabel('Filter by name').fill('mali')
  await list.getByRole('button', { name: /^Mali/ }).click()
  await expect(page).toHaveURL(/#\/at\/1400\/\d+$/)
  await expect(page.locator('.panel h2')).toHaveText(/Mali/)
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(page).toHaveURL(/#\/at\/1400$/)
})
test('the flat map and the globe replace each other', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('button', { name: 'Unroll into a flat map' }).click()
  await expect(page.locator('.world.flat')).toBeVisible()
  await page.getByRole('button', { name: 'Show as globe' }).click()
  await expect(page.locator('.world.flat')).toHaveCount(0)
})
test('map layers appear only for dates that have them', async ({ page }) => {
  await open(page, '#/at/117')
  await mapped(page)
  await page.getByRole('button', { name: 'Map layers' }).click()
  const roads = page.waitForResponse(/\/layers\//)
  await page.getByLabel(/Roman roads/).check()
  expect((await roads).ok()).toBe(true)
  await page.getByRole('slider', { name: 'Year' }).press('End')
  await expect(page.getByLabel(/Railways today/)).toBeVisible()
  await expect(page.getByLabel(/Roman roads/)).toHaveCount(0)
})
test('a map that fails to load can be tried again', async ({ page }) => {
  let block = true
  await page.route(/\/(maps|history)\//, (r) =>
    block ? r.abort() : r.continue(),
  )
  await open(page, '#/at/1200')
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('did not load')
  block = false
  await alert.getByRole('button').click()
  await expect(alert).toBeHidden()
  await mapped(page)
})
test('the atlas still draws where WebGL is missing', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...rest: unknown[]
    ) {
      return /webgl/.test(kind)
        ? null
        : (get as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof get
  })
  const bad = watch(page)
  await open(page, '#/at/1500')
  await expect(page.locator('[data-sheet]')).toBeVisible()
  await mapped(page)
  expect(bad).toEqual([])
})
test('the globe answers to the keyboard and picks what is under the pointer', async ({
  page,
}) => {
  await open(page, '#/at/today')
  await mapped(page)
  const globe = page.getByTestId('planet')
  await globe.focus()
  await globe.press('ArrowRight')
  await globe.press('+')
  await globe.press('0')
  const box = (await globe.boundingBox())!
  await page.waitForTimeout(1500)
  // Central Africa sits near the middle of the opening view.
  await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.56)
  await expect(page).toHaveURL(/#\/at\/today\/\d+$/)
})

test('an event opens on its own map and the next one follows', async ({
  page,
}) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('link', { name: /Columbus reaches/ }).click()
  await expect(page).toHaveURL(/#\/at\/1500\?event=columbus$/)
  const panel = page.locator('.panel')
  await expect(panel.getByRole('heading', { level: 2 })).toHaveText(
    /Columbus reaches/,
  )
  await expect(panel).toContainText('Why it matters')
  await expect(panel.locator('.credit a').first()).toHaveAttribute(
    'href',
    /^https:/,
  )
  await panel.getByRole('button', { name: /^Next/ }).click()
  await expect(page).toHaveURL(/event=gama$/)
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(page).toHaveURL(/#\/at\/1500$/)
  // Moving to another date also closes an event.
  await page.goBack()
  await page.goto('/#/at/1500?event=gama')
  await expect(panel).toBeVisible()
  await page.getByRole('slider', { name: 'Year' }).press('ArrowRight')
  await expect(panel).toHaveCount(0)
})
test('the tour starts from the opening and says how far it is', async ({
  page,
}) => {
  await open(page)
  await page.getByRole('link', { name: 'Take the tour' }).click()
  const panel = page.locator('.panel')
  await expect(panel).toContainText('Stop 1 of 15')
  await panel.getByRole('button', { name: /^Next/ }).click()
  await expect(panel).toContainText('Stop 2 of 15')
  await expect(page).toHaveURL(/#\/at\/-2500\?event=pyramid&tour=big$/)
})
test('the words of an event can be asked for again', async ({ page }) => {
  let block = true
  await page.route('**/moment-text-*.js', (r) =>
    block ? r.abort() : r.continue(),
  )
  await open(page, '#/at/1500?event=columbus')
  const alert = page.locator('.panel').getByRole('alert')
  await expect(alert).toContainText('did not load')
  block = false
  await alert.getByRole('button').click()
  await expect(page.locator('.panel')).toContainText('Why it matters')
})
test('a period name leads to its first map', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('button', { name: 'World wars' }).click()
  await expect(page).toHaveURL(/#\/at\/1914$/)
})
test('every event can be listed from the map', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('button', { name: /all events/ }).click()
  const panel = page.locator('.panel')
  await expect(panel.getByRole('link')).toHaveCount(moments.length)
  await panel.getByRole('link', { name: /Black Death/ }).click()
  await expect(page).toHaveURL(/event=plague$/)
})
