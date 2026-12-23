import { expect, test, type Page } from '@playwright/test'
import data from '../src/time/moments.json' with { type: 'json' }
import { touching } from './clear.ts'
import { mapped, open } from './open.ts'

const card = (page: Page) => page.locator('.flag a')
type Seen = { seen: { text: string; t: number }[] }
const play = (page: Page) =>
  page.getByRole('button', { name: 'Play history' }).click()

test('history plays event by event, each with its own date', async ({
  page,
}) => {
  test.setTimeout(60000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // When each card came, on the clock of the page.
  await page.addInitScript(() => {
    const seen: Seen['seen'] = []
    Object.assign(window, { seen })
    new MutationObserver(() => {
      const text = document.querySelector('.flag b')?.textContent
      if (text && text !== seen.at(-1)?.text)
        seen.push({ text, t: performance.now() })
    }).observe(document, { subtree: true, childList: true })
  })
  await open(page, '#/at/1450')
  await mapped(page)
  await play(page)
  await expect(card(page)).toContainText('about 1450', { timeout: 15000 })
  await expect(card(page)).toContainText('29 May 1453', { timeout: 15000 })
  await expect(card(page)).toContainText('Constantinople falls to the Ottomans')
  // The large year is the one of the event. The map keeps its own date.
  await expect(page.locator('.numeral.corner')).toContainText('1453')
  await expect(page.locator('.numeral .survey')).toHaveText('Map of 1450 CE')
  await expect(page).toHaveURL(/#\/at\/1450$/)
  await expect(page.getByRole('status')).toHaveText(
    '29 May 1453: Constantinople falls to the Ottomans',
  )
  // Nothing else asks for attention meanwhile.
  await expect(page.locator('.relic')).toHaveCount(0)
  await expect(page.locator('.around a')).toHaveCount(0)
  expect(await page.evaluate(touching)).toEqual([])
  // Long enough to read a date and a title, and to look at the map.
  const [a, b] = await page.evaluate(() => (window as never as Seen).seen)
  expect(b.t - a.t).toBeGreaterThan(5000)
})
test('a pause keeps the event, and playing goes on from there', async ({
  page,
}) => {
  await open(page, '#/at/1450')
  await mapped(page)
  await play(page)
  // A step along the timeline takes the story with it.
  await page.getByRole('slider', { name: 'Year' }).press('ArrowRight')
  await expect(page).toHaveURL(/#\/at\/1500$/)
  await expect(card(page)).toContainText('12 October 1492', { timeout: 9000 })
  await expect(page.locator('.numeral .survey')).toHaveText('Map of 1500 CE')
  await page.getByRole('button', { name: 'Pause' }).click()
  const told = await card(page).innerText()
  await page.waitForTimeout(5000)
  expect(await card(page).innerText()).toBe(told)
  await expect(page.locator('.relic')).toBeVisible()
  // The space bar does the same as the button.
  await page.getByRole('button', { name: 'Play history' }).evaluate((b) => {
    ;(b as HTMLElement).blur()
  })
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  await expect(card(page)).not.toHaveText(told, {
    timeout: 9000,
    useInnerText: true,
  })
  // A hand on the globe stops it, and a closer look puts the card away.
  const box = (await page.getByTestId('planet').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7)
  await page.mouse.wheel(0, -900)
  await expect(page.getByRole('button', { name: 'Play history' })).toBeVisible()
  await expect(card(page)).toHaveCount(0)
})
test('the card opens the page of its event', async ({ page }) => {
  await open(page, '#/at/1860')
  await mapped(page)
  await play(page)
  await expect(card(page)).toContainText('24 November 1859', { timeout: 9000 })
  await card(page).click()
  const panel = page.locator('.panel')
  await expect(panel).toContainText('24 November 1859')
  await expect(panel.locator('.on-map')).toHaveText('Map of 1860 CE')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  // The map stays near the place. Playing goes on with the same event.
  await expect(card(page)).toHaveCount(0)
  await play(page)
  await expect(card(page)).toContainText('24 November 1859', { timeout: 9000 })
})
test('a phone shows the exact date beside the name of the map', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '#/at/1945')
  await mapped(page)
  await expect(page.locator('.around a > span')).toHaveText(/6 August 1945/)
  for (const y of [1, 1450, 1945]) {
    await page.goto('/#/at/' + y)
    await expect(page.locator('.around a > span')).toBeVisible()
    await mapped(page)
    await play(page)
    await expect(card(page)).toBeVisible({ timeout: 9000 })
    expect(await page.evaluate(touching)).toEqual([])
    await page.getByRole('button', { name: 'Pause' }).click()
    await expect(page.locator('.relic')).toBeVisible()
    expect(await page.evaluate(touching)).toEqual([])
  }
})
test('Explore tells which day comes next in history', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 4, 29, 12))
  await open(page, '#/explore')
  const today = page.locator('.today')
  await expect(today).toContainText('On this day')
  await expect(today).toContainText('29 May 1453')
  await expect(today).toHaveAttribute('href', '#/at/1450?event=constantinople')
  await page.clock.setFixedTime(new Date(2027, 11, 30, 12))
  await page.reload()
  await expect(today).toContainText('Tomorrow in history')
  await expect(today).toContainText('31 December 1879')
})
test('days in the list exist and stand in their order', () => {
  const days = data.filter((m) => 'day' in m && m.day!.length === 2)
  expect(days.length).toBeGreaterThan(60)
  const want: Record<string, number[]> = {
    fall: [9, 4],
    magnacarta: [6, 15],
    constantinople: [5, 29],
    columbus: [10, 12],
    america: [7, 4],
    waterloo: [6, 18],
    moon: [7, 20],
    wall: [11, 9],
  }
  for (const [id, day] of Object.entries(want))
    expect(data.find((m) => m.id === id)).toMatchObject({ day })
})
test('the most important event stands beside its map', async ({ page }) => {
  for (const [year, title] of [
    ['1945', 'Atomic bombs destroy Hiroshima and Nagasaki'],
    ['1450', 'Constantinople falls to the Ottomans'],
  ]) {
    await open(page, '#/at/' + year)
    await expect(page.getByRole('link', { name: title })).toBeVisible()
  }
})
