import { expect, test } from '@playwright/test'
import moments from '../src/time/moments.json' with { type: 'json' }
import { mapped, open, risen, tools, watch } from './open.ts'

test('the Earth turns from age to age until someone starts', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  await risen(page)
  const year = page.locator('.numeral')
  await expect(year).toHaveText('1500BCE')
  await expect(year).not.toHaveText('1500BCE', { timeout: 30_000 })
  await page.getByRole('button', { name: 'Start exploring' }).click()
  await expect(page).toHaveURL(/#\/at\/-?\d+$/)
  await expect(page.getByRole('button', { name: 'Play history' })).toBeVisible()
  await expect(page.locator('.horizon')).toHaveCount(0)
  // Whoever crossed the horizon has gone behind it.
  await expect(page.locator('.rider:not(.down)')).toHaveCount(0)
})
test('nothing moves on its own when motion is reduced', async ({ page }) => {
  await open(page)
  await risen(page)
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
  const rider = page.locator('.rider svg'),
    before = await rider.boundingBox()
  await page.waitForTimeout(6500)
  await expect(page.locator('.numeral')).toHaveText('1500BCE')
  expect(await rider.boundingBox()).toEqual(before)
})
test('pausing stops whoever crosses the horizon', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  await risen(page)
  const orbit = page.locator('.orbit'),
    at = () => orbit.evaluate((e) => getComputedStyle(e).transform),
    first = await at()
  await expect.poll(at).not.toBe(first)
  await page.getByRole('button', { name: 'Pause' }).click()
  const held = await at()
  await page.waitForTimeout(700)
  expect(await at()).toBe(held)
})
// Fourteen turns of the globe are a lot for a machine without a graphics card.
for (const part of [
  [0, 1],
  [2, 3],
  [4, 5, 6],
])
  test(`the ages ${part} of the opening have two scenes each`, async ({
    page,
  }) => {
    const bad = watch(page)
    await open(page)
    await risen(page)
    const ages = page.locator('.reel li button'),
      years = new Set<string>(),
      riders = new Set<string>()
    for (const i of part)
      for (const again of [false, true]) {
        if (i || again) await ages.nth(i).click()
        await expect
          .poll(async () => {
            await risen(page)
            return years.has(await page.locator('.numeral').innerText())
          })
          .toBe(false)
        years.add(await page.locator('.numeral').innerText())
        await expect(ages.nth(i)).toHaveAttribute('aria-current', 'true')
        // Small, on the page and above the edge of the Earth.
        const rider = page.locator('.rider:not(.down) svg')
        riders.add(await rider.innerHTML())
        const box = (await rider.boundingBox())!
        expect(box.width).toBeLessThan(1280 / 6)
        expect(box.x).toBeGreaterThan(0)
        expect(box.x + box.width).toBeLessThan(1280)
        expect(box.y).toBeGreaterThan(80)
        expect(box.y + box.height).toBeLessThan(800 / 2)
      }
    expect(years.size).toBe(part.length * 2)
    expect(riders.size).toBe(part.length * 2)
    expect(bad).toEqual([])
  })
test('a click anywhere on the Earth starts the map too', async ({ page }) => {
  await open(page)
  await risen(page)
  await page.mouse.click(500, 420)
  await expect(page).toHaveURL(/#\/at\/-1500$/)
  // The door in the menu leads back to the map as it was left.
  const doors = page.getByRole('navigation', { name: 'Main' })
  await page.getByRole('slider', { name: 'Year' }).press('End')
  await doors.getByRole('link', { name: 'Explore' }).click()
  await doors.getByRole('link', { name: 'Map', exact: true }).click()
  await expect(page).toHaveURL(/#\/at\/today$/)
})
test('the timeline works from the keyboard and says its date', async ({
  page,
}) => {
  await open(page, '#/at/1200')
  await mapped(page)
  const year = page.getByRole('slider', { name: 'Year' })
  await year.focus()
  await year.press('Home')
  await expect(year).toHaveAttribute('aria-valuetext', '3000 BCE')
  await year.press('End')
  await expect(year).toHaveAttribute('aria-valuetext', 'Today')
  await year.press('ArrowLeft')
  await expect(year).toHaveAttribute('aria-valuetext', '2019 CE')
  await expect(page).toHaveURL(/#\/at\/2019$/)
})
test('a year without a survey opens the closest one and says so', async ({
  page,
}) => {
  await open(page, '#/at/1234')
  await mapped(page)
  await expect(page.locator('main [role=status]').first()).toHaveText(
    /^12\d\d CE, \d+ mapped areas$/,
  )
  await expect(page).toHaveTitle(/^12\d\d CE/)
})
test('a polity can be found in the list, read and closed', async ({ page }) => {
  await open(page, '#/at/1400')
  await mapped(page)
  await tools(page, /^List of \d+ places$/)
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
  await tools(page, 'Flat map')
  await expect(page.locator('.world.flat')).toBeVisible()
  await page.getByRole('button', { name: 'Globe', exact: true }).click()
  await expect(page.locator('.world.flat')).toHaveCount(0)
})
test('map layers appear only for dates that have them', async ({ page }) => {
  await open(page, '#/at/117')
  await mapped(page)
  await page.getByRole('button', { name: 'Map tools' }).click()
  const roads = page.waitForResponse(/\/layers\//)
  await page.getByLabel(/Roman roads/).check()
  expect((await roads).ok()).toBe(true)
  await page.getByRole('slider', { name: 'Year' }).press('End')
  await expect(page.getByLabel(/Railways today/)).toBeVisible()
  await expect(page.getByLabel(/Roman roads/)).toHaveCount(0)
})
test('the opening says what did not load and can still be left', async ({
  page,
}) => {
  let block = true
  await page.route(/\/(maps|history)\//, (r) =>
    block ? r.abort() : r.continue(),
  )
  await open(page)
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('did not load')
  await page
    .getByRole('button', { name: 'Start exploring' })
    .click({ trial: true })
  block = false
  await alert.getByRole('button').click()
  await risen(page)
  await expect(alert).toBeHidden()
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
  await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.6)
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
test('the tour starts and says how far it is', async ({ page }) => {
  await open(page, '#/tours')
  await page
    .getByRole('link', { name: /^Start/ })
    .first()
    .click()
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
  // Its dates have room now, and the age before has folded away.
  const lit = page.locator('.eras .lit')
  await expect(lit).toHaveText('World wars')
})
test('every event can be listed from the map', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('button', { name: /events/ }).click()
  const panel = page.locator('.panel')
  await expect(panel.locator('a[href*="event="]')).toHaveCount(moments.length)
  await panel.getByRole('link', { name: /Black Death/ }).click()
  await expect(page).toHaveURL(/event=plague$/)
})
