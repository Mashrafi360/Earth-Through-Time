import { expect, test } from '@playwright/test'
import { when } from '../src/gallery/when.ts'
import data from '../src/world/finds.json' with { type: 'json' }
import { mapped, open, watch } from './open.ts'

test('the front page shows things of the time, not its sources', async ({
  page,
}) => {
  const bad = watch(page)
  for (const hash of ['', '#/at/1500', '#/at/1945', '#/at/today']) {
    await open(page, hash)
    await mapped(page)
    const main = page.locator('main')
    await expect(main).not.toContainText(
      /Cliopatria|CShapes|Natural Earth|GitHub|Painted in|Source/i,
    )
    await expect(main.locator('a[href^=http]')).toHaveCount(0)
    expect(await page.locator('.relics button').count()).toBeGreaterThan(2)
  }
  expect(bad).toEqual([])
})
test('the credits stay one click away', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.locator('.survey button').first().click()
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
  await button.click()
  await expect(panel.locator('h2')).toHaveText(String(first[0]))
  await expect(panel.locator('.happened')).toHaveText(String(first[1]))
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
  await expect(page.locator('.relics button').first()).toHaveAccessibleName(
    /BCE$/,
  )
})
test('our own time shows its machines, and names who photographed them', async ({
  page,
}) => {
  await open(page, '#/at/today')
  await mapped(page)
  const names = page.locator('.relics button')
  await expect(names.filter({ hasText: 'AI graphics card' })).toBeVisible()
  await names.filter({ hasText: 'Laptop' }).click()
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
  await page.locator('.relics button').first().click()
  const panel = page.locator('.panel')
  await expect(panel.locator('h2')).toHaveText('Enigma machine')
  await expect(panel.locator('.happened')).toHaveText('1930s–1945')
  await expect(panel.getByRole('alert')).toContainText('did not load')
})
for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [844, 390],
  [390, 844],
  [320, 568],
])
  test(`things keep clear of everything else at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    // The opening, and the dates with the longest names.
    for (const hash of ['', '#/at/650', '#/at/1550', '#/at/1600']) {
      await open(page, hash)
      await mapped(page)
      const hits = await page.evaluate(() => {
        // What is really drawn, not the box around it.
        const ink = (e: Element) => {
            const range = document.createRange()
            range.selectNodeContents(e)
            return range.getBoundingClientRect()
          },
          all = (s: string) =>
            [...document.querySelectorAll(s)].filter(
              (e) =>
                e.getClientRects().length &&
                getComputedStyle(e).visibility !== 'hidden',
            ),
          things = all('.relics li').map((li) => ({
            of: li.textContent!,
            parts: [...li.querySelectorAll('img, b, small')]
              .filter((e) => e.getClientRects().length)
              .map((e) =>
                e.tagName === 'IMG' ? e.getBoundingClientRect() : ink(e),
              ),
          })),
          others = all(
            '.top a, .top button, .tools button, .around h2, .around li b, .around li span, .around > .text, .lead h1, .lead p, .lead .acts > *, .survey button, .stop.now b',
          ).map((e) => ({ of: e.textContent || e.ariaLabel!, r: ink(e) })),
          cross = (a: DOMRect, b: DOMRect) =>
            a.left < b.right - 1 &&
            b.left < a.right - 1 &&
            a.top < b.bottom - 1 &&
            b.top < a.bottom - 1
        const out: string[] = []
        things.forEach((t, i) => {
          for (const r of t.parts) {
            if (r.left < 0 || r.right > innerWidth || r.top < 0)
              out.push(t.of + ' leaves the window')
            for (const o of others)
              if (cross(r, o.r)) out.push(t.of + ' on ' + o.of)
            for (const n of things.slice(i + 1))
              if (n.parts.some((q) => cross(r, q)))
                out.push(t.of + ' on ' + n.of)
          }
        })
        return [...new Set(out)]
      })
      expect(hits, hash).toEqual([])
    }
  })
test('centuries before the common era count down', () => {
  expect(when('13th century BCE')).toBe(-1300)
  expect(when('late 6th century BCE')).toBe(-530)
  expect(when('Possibly 6th–5th century BCE')).toBe(-600)
  expect(when('13th century')).toBe(1201)
  expect(when('Early 1st–early 3rd century')).toBe(1)
})
