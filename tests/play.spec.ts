import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import moments from '../src/time/moments.json' with { type: 'json' }
import { profiles } from '../src/library/records.ts'
import { open, watch } from './open.ts'

const sizes = JSON.parse(readFileSync('public/library/sizes.json', 'utf8')) as [
  id: string,
  year: number,
  w: number,
  h: number,
  km: number,
][]
const land = new Map(
  sizes.map((s) => [profiles.find((p) => p.id === s[0])!.name, s[4]]),
)
const happened = new Map(moments.map((m) => [m.title, m.year]))
const main = (page: Page) => page.locator('main')

test('the hub leads to every game and to things to try', async ({ page }) => {
  await open(page, '#/play')
  for (const to of [
    '#/play/where',
    '#/play/year',
    '#/play/order',
    '#/play/size',
    '#/play/alive',
    '#/play/scale',
    '#/compare?tab=photos',
    '#/compare?tab=maps',
  ])
    await expect(main(page).locator(`a[href="${to}"]`).first()).toBeAttached()
})
test('a pin on the globe is measured against the real place', async ({
  page,
}) => {
  const bad = watch(page)
  await open(page, '#/play/where')
  await expect(main(page)).toContainText('names hidden')
  const globe = (await page.getByTestId('planet').boundingBox())!
  for (let i = 1; i <= 5; i++) {
    await expect(main(page)).toContainText(i + ' of 5')
    if (i === 1) {
      const answer = page.getByRole('button', { name: 'This is my answer' })
      // The globe takes a moment to arrive, so a click may have to be repeated.
      await expect(async () => {
        await page.mouse.click(
          globe.x + globe.width * 0.68,
          globe.y + globe.height * 0.5,
        )
        await expect(answer).toBeVisible({ timeout: 500 })
      }).toPass()
    } else
      await page
        .getByRole('button', { name: 'Pin the middle of the globe' })
        .click()
    await page.getByRole('button', { name: 'This is my answer' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'km' })).toHaveText(
      /^[\d,]+ km away, \d+ points$/,
    )
    await page
      .getByRole('button', { name: i < 5 ? 'Next place' : 'See your result' })
      .click()
  }
  await expect(page.locator('h1')).toContainText('of 500 points')
  await expect(page.locator('.recap a')).toHaveCount(5)
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(main(page)).toContainText('1 of 5')
  expect(bad).toEqual([])
})
test('the year is guessed on the timeline and then named', async ({ page }) => {
  const bad = watch(page)
  await open(page, '#/play/year')
  for (let i = 1; i <= 5; i++) {
    await expect(main(page)).toContainText(i + ' of 5')
    const year = page.getByRole('slider', { name: 'Year' })
    await year.focus()
    await year.press('ArrowRight')
    await expect(page.getByRole('button', { name: /^It is / })).toHaveText(
      /1500/,
    )
    await page.getByRole('button', { name: /^It is / }).click()
    await expect(page.locator('h1')).toHaveText(/^(It was .+|Exactly right)$/)
    await page
      .getByRole('button', { name: i < 5 ? 'Next map' : 'See your result' })
      .click()
  }
  await expect(page.locator('h1')).toContainText('of 500 points')
  expect(bad).toEqual([])
})
test('events go into order, and three mistakes end the game', async ({
  page,
}) => {
  await open(page, '#/play/order')
  const line = page.getByRole('list', { name: 'Events in order' }),
    titles = line.locator('li > div > span'),
    place = async (right: boolean) => {
      const now = happened.get((await page.locator('h1').textContent())!)!,
        years = (await titles.allTextContents()).map((t) => happened.get(t)!),
        good = years.filter((y) => y < now).length
      await line
        .getByRole('button')
        .nth(right ? good : good ? 0 : years.length)
        .click()
    }
  for (let i = 0; i < 4; i++) await place(true)
  await expect(main(page)).toContainText('4 placed')
  for (let i = 0; i < 3; i++) await place(false)
  await page.getByRole('button', { name: 'See your result' }).click()
  await expect(page.locator('h1')).toContainText('4 events placed')
  // The result is kept in this browser and shown beside the game.
  await page.goto('/#/play')
  await expect(main(page)).toContainText('4 events placed')
})
test('the larger empire wins, by the measured area', async ({ page }) => {
  await open(page, '#/play/size')
  const sides = page.locator('.sides button'),
    pick = async (right: boolean) => {
      await expect(page.locator('h1')).toHaveText('Which one was bigger?')
      const [a, b] = (await sides.locator('b').allTextContents()).map((n) =>
        land.get(n)!,
      )
      await sides.nth(a > b === right ? 0 : 1).click()
      await expect(page.locator('h1')).toContainText(right ? 'Right.' : 'No.')
    }
  for (let i = 0; i < 3; i++) {
    await pick(true)
    await page.getByRole('button', { name: 'Next pair' }).click()
  }
  await expect(main(page)).toContainText('3 right')
  await pick(false)
  await expect(main(page)).toContainText('2 of 3 lives left')
})
test('games say when their data is missing', async ({ page }) => {
  let block = true
  await page.route('**/library/sizes.json', (r) =>
    block ? r.abort() : r.continue(),
  )
  await open(page, '#/play/size')
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('did not load')
  block = false
  await alert.getByRole('button').click()
  await expect(page.locator('h1')).toHaveText('Which one was bigger?')
})
