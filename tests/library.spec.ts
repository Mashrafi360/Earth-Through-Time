/// <reference lib="dom" />
import { test, expect, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { mapped, entity, cityDate } from '../src/library/records.ts'
import { libraryMatches } from '../src/library/search.ts'
import { MODERN, regional, resolve } from '../src/dates.ts'
import { readFileSync } from 'node:fs'
import type { Cities } from '../src/library/records.ts'

async function axe(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([])
}
test('dated identity, aliases, chronology, links and independent map records', () => {
  expect(mapped(1900, 710)?.id).toBe('qing')
  expect(mapped(1914, 710)).toBeUndefined()
  expect(mapped(1990, 710)?.id).toBe('chinese')
  expect([1914, 1945, 2019].map((n) => mapped(n, 365)?.id)).toEqual([
    'russian',
    'soviet',
    'russia',
  ])
  expect(mapped(1914, 640)?.id).toBe('ottoman')
  expect(mapped(1925, 640)?.id).toBe('turkey')
  expect(entity('india')?.maps.some(([y]) => y < 1947 && !!y)).toBeFalsy()
  expect(entity('maya')?.maps.map(([y])=>y)).toContain(500)
  expect(libraryMatches('Tawantinsuyu')[0].profile?.id).toBe('inca')
  expect(resolve(1817)).toBeUndefined()
  expect(resolve(MODERN)).toBe(MODERN)
  const city = JSON.parse(
    readFileSync('public/library/cities.json', 'utf8'),
  ) as Cities
  expect(city.istanbul.map((x) => x.name)).toContain('Byzantium')
  expect(city.istanbul.find((x) => x.year === 500)?.entity).toBe('byzantine')
  expect(city.istanbul.find((x) => x.year === 0)?.capital).toBe(false)
  expect(cityDate(0)).toContain('Modern')
})
test('modern edition, country selection, layers and disputed sources', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.switchMap').click()
  await expect(page.locator('.reference')).toContainText('5.1.1')
  await page.locator('.territories').getByText('India', { exact: true }).click()
  await expect(page.locator('aside')).toContainText('Record IND')
  await page.locator('.reference').click()
  await expect(page.locator('dialog')).toContainText('de facto')
  await page.keyboard.press('Escape')
  await page.locator('.switchMap').click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByTitle('Search places').click()
  await page.locator('dialog input').fill('Bangladesh')
  await page.locator('.result').filter({ hasText: 'NE 5.1.1' }).click()
  await expect(page.locator('aside')).toContainText('Record BGD')
})
test('regional maps render only at exact supported dates', async ({ page }) => {
  await page.goto('/')
  for (const y of regional) {
    await page.getByLabel('Show ' + y).click()
    await expect(page.locator('.reference')).toContainText(
      y + ' · Europe subset',
    )
    await expect(page.locator('aside')).toContainText('Blank areas lack data')
  }
  await page.locator('.territories').getByText('France').click()
  await expect(page.locator('aside')).toContainText('European portion only')
  await page.getByTitle('Next snapshot').click()
  await expect(page.locator('aside')).toContainText('1886')
})
test('reader from map, related history, browser navigation and map restoration', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByLabel('Show 1914').click()
  await page.locator('.territories').getByText('Ottoman Empire').click()
  await page.getByTitle('Zoom out').click()
  const initial = await page.locator('.sheet').getAttribute('style')
  await page.getByText('View full profile').click()
  await expect(page.locator('.reader h1')).toHaveText('Ottoman Empire')
  await expect(page.locator('.narrative li')).toHaveCount(3)
  await page.locator('.narrative summary').click()
  await expect(page.locator('.narrative details')).toHaveAttribute('open', '')
  await page.locator('.narrative summary').click()
  await expect(page.locator('.narrative details')).not.toHaveAttribute(
    'open',
    '',
  )
  await page.locator('.connection a').first().click()
  await expect(page.locator('.reader h1')).toHaveText('Byzantine Empire')
  await page.goBack()
  await expect(page.locator('.reader h1')).toHaveText('Ottoman Empire')
  await page.goForward()
  await expect(page.locator('.reader h1')).toHaveText('Byzantine Empire')
  await page.getByText('Return to map').click()
  await expect(page.locator('aside h1')).toHaveText('Ottoman Empire')
  await expect(page.locator('.sheet')).toHaveAttribute('style', initial!)
})
test('search, profile-only directory, direct URLs, sources and accessibility', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByTitle('Search places')).toBeVisible()
  await page.keyboard.press('/')
  await page.locator('dialog input').fill('Kemet')
  await page.locator('.result').first().click()
  await expect(page.locator('.margin')).toContainText(
    '3000 BCE',
  )
  await expect(page.locator('.narrative details a').first()).toHaveAttribute(
    'href',
    /worldhistory/,
  )
  await page.reload()
  await expect(page.locator('.reader h1')).toHaveText('Ancient Egypt')
  await axe(page)
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await page
    .getByLabel('availability', { exact: true })
    .selectOption('Profile only')
  await page.getByLabel('region', { exact: true }).selectOption('Africa')
  await expect(page.locator('.library')).toContainText('Great Zimbabwe')
  await expect(page.locator('.library')).not.toContainText('United States')
  await axe(page)
})
test('city evidence without boundaries, dated names and marker placement', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByTitle('Search places')).toBeVisible()
  await page.keyboard.press('/')
  await page.locator('dialog input').fill('Constantinople')
  await page.locator('.result').first().click()
  await expect(page.locator('aside h1')).toHaveText('Constantinople')
  await page.locator('aside summary').filter({hasText:'Other dated observations'}).click()
  await page.locator('aside .chips').getByText('500', { exact: true }).click()
  await expect(page.locator('.reference')).toContainText('500 CE')
  await expect(page.locator('canvas.political')).toHaveCount(1)
  await expect(page.locator('aside')).toContainText('CC BY 3.0')
  const marker = page.locator('.marker.picked')
  await expect(marker).toContainText('Constantinople')
  const v = await page.locator('.viewport').boundingBox(),
    m = await marker.boundingBox()
  expect(Math.abs(m!.x + m!.width / 2 - v!.x - v!.width / 2)).toBeLessThan(1)
  await page.getByLabel('Show 1914').click()
  await expect(page.locator('.marker').first()).toBeVisible()
  const first = await page.locator('.marker').count()
  await page.getByTitle('Zoom in').click()
  expect(await page.locator('.marker').count()).toBeGreaterThan(0)
  expect(first).toBeGreaterThan(0)
  const boxes = await page
    .locator('.marker span')
    .evaluateAll((els) => els.map((x) => x.getBoundingClientRect().toJSON()))
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1))
      expect(
        a.right <= b.left ||
          b.right <= a.left ||
          a.bottom <= b.top ||
          b.bottom <= a.top,
      ).toBeTruthy()
  await page.locator('.marker').first().click()
  await expect(page.locator('aside')).toContainText('Capital observation')
})
test('mobile sheet and full dates on phone and tablet', async ({ page }) => {
  await page.goto('/')
  for (const width of [360, 390, 820]) {
    await page.setViewportSize({ width, height: width === 820 ? 1024 : 800 })
    await page.getByLabel('Show 1939').click()
    await expect(page.locator('.reference')).toContainText('1939')
    await expect
      .poll(() =>
        page.locator('.ruler').evaluate((el) => {
          const r = el.getBoundingClientRect(),
            buttons = Array.from(
              el.children as HTMLCollectionOf<HTMLElement>,
            ).map((b) => b.getBoundingClientRect())
          const selected = el
            .querySelector('[aria-pressed=true]')!
            .getBoundingClientRect()
          return (
            selected.left >= r.left - 1 &&
            selected.right <= r.right + 1 &&
            buttons.every(
              (b) =>
                b.left >= r.right - 1 ||
                b.right <= r.left + 1 ||
                (b.left >= r.left - 1 && b.right <= r.right + 1),
            )
          )
        }),
      )
      .toBeTruthy()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('Show 1914').click()
  await page.locator('.mobileIndex').click()
  await page.locator('.territories').getByText('Ottoman Empire').click()
  const sheet = page.locator('aside')
  await page.getByTitle('Collapse information').click()
  expect((await sheet.boundingBox())!.height).toBeLessThan(70)
  await page.getByTitle('Expand information').click()
  await page.getByTitle('Expand information').click()
  expect((await sheet.boundingBox())!.height).toBeGreaterThan(500)
  await expect(page.locator('.time')).toBeVisible()
})
test('failed profile, missing media and missing profile address', async ({
  page,
}) => {
  await page.route('**/library/rome.json', (r) => r.abort(), { times: 1 })
  await page.route('**/library/*.jpg', (r) => r.abort())
  await page.goto('/#/profile/rome')
  await page.getByText('Profile unavailable · Retry').click()
  await expect(page.locator('figure')).toContainText('Image unavailable')
  await page.goto('/#/profile/unknown')
  await expect(page.getByRole('alert')).toContainText('No profile')
})
test('lazy city error and recovery with keyboard date steps', async ({
  page,
}) => {
  await page.route('**/library/cities.json', (r) => r.abort(), { times: 1 })
  await page.goto('/')
  await page.getByTitle('Map layers').click()
  await page.getByLabel('Cities & capitals').check()
  await page.getByTitle('Close layers').click()
  await page.getByText('City data unavailable · Retry').click()
  await expect(page.locator('.marker').first()).toBeVisible()
  await page.getByLabel('Show 1885').click()
  await page.getByLabel('Show 1885').press('ArrowRight')
  await expect(page.locator('.reference')).toContainText('1886')
})
test('touch gesture changes sheet size while timeline remains reachable', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  })
  await page.goto('/')
  await page.getByLabel('Show 1914').tap()
  await page.locator('.mobileIndex').tap()
  const grip = await page.locator('.grip').boundingBox()
  const cdp = await page.context().newCDPSession(page)
  const x = 165,
    y = grip!.y + 20
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y }],
  })
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x, y: y - 85 }],
  })
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(page.locator('.grip')).toHaveAttribute('data-step', '2')
  await page.getByTitle('Next snapshot').tap()
  await expect(page.locator('.reference')).toContainText('1925')
  await page.close()
})

import {
  compatiblePeriod,
  labelAt,
  type EntityIdentity,
} from '../src/library/schema.ts'

test('reject inconsistent name dates and keep source terminology separate', () => {
  const period = {
    name: 'Historical label',
    start: { year: 1914, precision: 'year' as const },
    end: { year: 1918, precision: 'year' as const },
    refs: ['test'],
  }
  expect(compatiblePeriod(1910, 1918, period)).toBe(true)
  expect(compatiblePeriod(1915, 1918, period)).toBe(false)
  expect(
    compatiblePeriod(1900, 1920, {
      ...period,
      end: { year: 1912, precision: 'approximate' },
    }),
  ).toBe(false)
  expect(
    compatiblePeriod(-4, 4, {
      ...period,
      start: { year: 0, precision: 'year' },
    }),
  ).toBe(false)
  const record: EntityIdentity = {
    id: 'fixture',
    name: 'Default',
    type: 'Historical state',
    names: [{ ...period, name: 'Provider label', usage: 'source' }, period],
  }
  expect(labelAt(record, 1914)).toBe('Historical label')
  expect(labelAt(record, 1925)).toBe('Default')
})

test('early date search shows only supported points on relief', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByTitle('Search places')).toBeVisible()
  await page.keyboard.press('/')
  await page.locator('dialog input').fill('100 CE')
  await page.getByRole('button', { name: /Settlements · 100 CE/ }).click()
  await expect(page.locator('.notice')).toContainText('No political map')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(
    page.locator('.marker').filter({ hasText: 'Rome' }),
  ).toBeVisible()
  await expect(
    page.locator('.marker').filter({ hasText: 'London' }),
  ).toHaveCount(0)
  await page.getByTitle('Jump to year').click()
  await page.getByRole('button', { name: '● 1200 CE' }).click()
  await expect(page.locator('.marker').filter({hasText:'Constantinople'})).toHaveCount(1)
  await expect(page.locator('.marker').filter({hasText:'Constantinople'})).toBeVisible()
})

test('modern request failure never substitutes the 2019 map', async ({
  page,
}) => {
  await page.route('**/maps/modern-*.bin', (r) => r.abort(), { times: 1 })
  await page.goto('/')
  await page.getByLabel('Show 2019').click()
  await expect(page.locator('canvas')).toBeVisible()
  await page.getByTitle('Map layers').click()
  await page.getByLabel('Modern borders').click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByText('Map for modern reference failed · Retry').click()
  await expect(page.locator('.reference')).toContainText('5.1.1')
  await axe(page)
})
