import { expect, test } from '@playwright/test'
import { when } from '../src/gallery/when.ts'
import data from '../src/world/finds.json' with { type: 'json' }
import moments from '../src/time/moments.json' with { type: 'json' }
import { inEra } from '../src/dates.ts'
import { touching } from './clear.ts'
import { mapped, open, risen, tools, watch } from './open.ts'

const titles = moments.map((m) => m.title)

test('the front page shows things of the time, not its sources', async ({
  page,
}) => {
  const bad = watch(page)
  for (const hash of ['', '#/at/1500', '#/at/1945', '#/at/today']) {
    await open(page, hash)
    await (hash ? mapped(page) : risen(page))
    const main = page.locator('main')
    await expect(main).not.toContainText(
      /Cliopatria|CShapes|Natural Earth|GitHub|Painted in|Source/i,
    )
    await expect(main.locator('a[href^=http]')).toHaveCount(0)
    // One thing at a time, with a dot for each of the others. The opening has
    // no things and no pictures at all.
    await expect(page.locator('.relic .one')).toHaveCount(hash ? 1 : 0)
    if (hash)
      expect(await page.locator('.beads button').count()).toBeGreaterThan(2)
    else await expect(page.locator('main img, #behind img')).toHaveCount(0)
  }
  expect(bad).toEqual([])
})
test('the credits stay one click away', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await tools(page, /^List of \d+ places$/)
  await page.getByRole('link', { name: 'How the maps were made' }).click()
  await expect(page.locator('main')).toContainText('CShapes 2.0')
})
test('a thing opens with its own date, turns to the next and closes', async ({
  page,
}) => {
  await open(page, '#/at/1500')
  await mapped(page)
  const [first, second] = data.dates['1500'].map(
      (id) => (data.things as Record<string, (string | number)[]>)[id],
    ),
    panel = page.locator('.panel'),
    button = page.getByRole('button', { name: `${first[0]} ${first[1]}` })
  // The dots turn to the others and back.
  await page.getByRole('button', { name: 'Show ' + second[0] }).click()
  await expect(page.locator('.relic')).toContainText(String(second[0]))
  await page.getByRole('button', { name: 'Show ' + first[0] }).click()
  await button.click()
  await expect(panel.locator('h2')).toHaveText(String(first[0]))
  await expect(panel.locator('.happened')).toHaveText(inEra(String(first[1])))
  await expect(
    panel.getByRole('link', { name: 'See the full picture' }),
  ).toHaveAttribute('href', '#/pictures?work=' + data.dates['1500'][0])
  await expect(panel.locator('.credit')).toContainText('CC0')
  await panel.getByRole('button', { name: /^Next/ }).click()
  await expect(panel.locator('h2')).toHaveText(String(second[0]))
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  // Another date has other things, and an open one does not follow it there.
  await button.click()
  await page.getByRole('slider', { name: 'Year' }).press('Home')
  await expect(panel).toHaveCount(0)
  await expect(page.locator('.relic .one')).toHaveAccessibleName(/BCE$/)
})
test('our own time shows its machines, and names who photographed them', async ({
  page,
}) => {
  await open(page, '#/at/today')
  await mapped(page)
  await expect(
    page.getByRole('button', { name: 'Show AI graphics card' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Show Laptop' }).click()
  await page.locator('.relic .one').click()
  const credit = page.locator('.panel .credit')
  await expect(credit).toContainText('Photograph by Jason Flores')
  await expect(credit.getByRole('link', { name: 'CC BY 2.0' })).toHaveAttribute(
    'href',
    'https://creativecommons.org/licenses/by/2.0/',
  )
  await expect(credit.getByRole('link', { name: 'Flickr' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.flickr\.com\/photos\//,
  )
  await expect(credit).toContainText('The background was removed')
  await expect(credit.getByRole('link', { name: 'Apple' })).toBeVisible()
})
test('a picture that fails still leaves the name and the date', async ({
  page,
}) => {
  await page.route('**/visual/index.bin', (r) => r.abort())
  await open(page, '#/at/1945')
  await mapped(page)
  await page.locator('.relic .one').click()
  const panel = page.locator('.panel')
  await expect(panel.locator('h2')).toHaveText('Enigma machine')
  await expect(panel.locator('.happened')).toHaveText('1930s–1945 CE')
  await expect(panel.getByRole('alert')).toContainText('did not load')
})
for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [844, 390],
  [740, 360],
  [667, 375],
  [390, 844],
  [360, 640],
  [320, 568],
])
  test(`the front page keeps clear of itself at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    // The opening, and the dates with the longest names.
    for (const hash of [
      '',
      '#/at/-3000',
      '#/at/650',
      '#/at/1550',
      '#/at/1600',
    ]) {
      await open(page, hash)
      await (hash ? mapped(page) : risen(page))
      expect(await page.evaluate(touching), hash).toEqual([])
    }
    await tools(page, 'Flat map')
    await page.keyboard.press('Escape')
    expect(await page.evaluate(touching), 'flat').toEqual([])
  })
test('centuries before the common era count down', () => {
  expect(when('13th century BCE')).toBe(-1300)
  expect(when('late 6th century BCE')).toBe(-530)
  expect(when('Possibly 6th–5th century BCE')).toBe(-600)
  expect(when('13th century')).toBe(1201)
  expect(when('Early 1st–early 3rd century')).toBe(1)
})
test('no headline is cut off beside the map', async ({ page }) => {
  await open(page, '#/at/1650')
  const headline = page.locator('.around b')
  await expect(headline).toBeVisible()
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [360, 800],
    [390, 844],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    const cut = await headline.evaluate((e, titles) => {
      const own = e.textContent
      const list = titles.filter((t) => {
        e.textContent = t
        return e.scrollHeight > e.clientHeight + 2
      })
      e.textContent = own
      return list
    }, titles)
    expect(cut, width + ' by ' + height).toEqual([])
  }
})
