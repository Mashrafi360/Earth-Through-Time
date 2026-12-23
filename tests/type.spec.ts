import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { mapped, open } from './open.ts'

const look = (page: Page, of: string) =>
  page
    .locator(of)
    .first()
    .evaluate((e) => {
      const s = getComputedStyle(e)
      return [s.fontSize, s.fontWeight, s.fontVariationSettings].join(' · ')
    })

for (const [name, width, height] of [
  ['desktop', 1366, 768],
  ['phone', 390, 844],
] as const)
  test(`years and titles look the same in every age on a ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page, '#/at/-1500')
    const parts = [
        '.numeral.corner',
        '.around b',
        '.around a > span',
        '.stop b',
      ],
      seen = parts.map(() => new Set<string>())
    for (const y of [-1500, 117, 650, 1200, 1500, 1860, 1945, 'today']) {
      await page.goto('/#/at/' + y)
      await mapped(page)
      for (const [i, p] of parts.entries()) seen[i].add(await look(page, p))
    }
    for (const s of seen) expect([...s]).toHaveLength(1)
  })
test('the titles of pages of one kind have the same size', async ({ page }) => {
  for (const kind of [
    // The pages with the row of words on top.
    ['explore', 'people', 'tours', 'pictures', 'compare', 'play'],
    // The pages below them.
    ['time/medieval', 'compare?tab=scale', 'about'],
    ['surprise/event/hannibal', 'surprise/thing/met-544227'],
  ]) {
    const seen = new Set<string>()
    for (const hash of kind) {
      await open(page, '#/' + hash)
      seen.add(await look(page, 'h1'))
    }
    expect([...seen], kind.join()).toHaveLength(1)
  }
})
test('styles take their sizes and weights from one list', () => {
  const bad: string[] = []
  for (const f of readdirSync('src', { recursive: true }) as string[]) {
    if (!f.endsWith('.css')) continue
    for (const [line] of readFileSync('src/' + f, 'utf8').matchAll(
      /font-size: [\d.]+px|font-weight: \d+/g,
    ))
      bad.push(f + ' ' + line)
  }
  // The one large figure in World in numbers.
  expect(bad).toEqual(['measure/measure.css font-size: 72px'])
})
