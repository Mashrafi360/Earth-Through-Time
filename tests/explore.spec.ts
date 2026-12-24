import { expect, test } from '@playwright/test'
import { periods } from '../src/time/periods.ts'
import { journeys } from '../src/discover/routes.ts'
import tours from '../src/time/tours.json' with { type: 'json' }
import { open } from './open.ts'

test('every time is a page that leads to the next', async ({ page }) => {
  await open(page, '#/explore')
  await page.getByRole('link', { name: /First cities/ }).click()
  for (const [i, p] of periods.entries()) {
    await expect(page.locator('h1')).toHaveText(p.name)
    expect(
      await page.locator('main a[href*="thing="]').count(),
    ).toBeGreaterThan(3)
    expect(
      await page.locator('main a[href*="event="]').count(),
    ).toBeGreaterThan(3)
    if (i < periods.length - 1)
      await page
        .getByRole('link', {
          name: new RegExp('^Next.*' + periods[i + 1].name),
        })
        .click()
  }
})
test('an object on a cover opens beside the globe', async ({ page }) => {
  await open(page, '#/time/modern')
  await page.getByRole('link', { name: /Apollo 11 capsule/ }).click()
  await expect(page).toHaveURL(/#\/at\/.+\?thing=/)
  await expect(page.locator('.panel h2')).toHaveText('Apollo 11 capsule')
})
test('seven night views stand for the seven times', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [
    [1241, 700],
    [1440, 810],
    [1920, 1080],
    [820, 1180],
    [393, 751],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page, '#/explore')
    await expect(page.locator('.times li .lights')).toHaveCount(7)
    // The drawings speak alone: no object stands for a time.
    await expect(page.locator('.times img')).toHaveCount(0)
    const bad = await page.locator('.times li').evaluateAll((all) => {
      const at = all.map((a) =>
        a.querySelector('.lights')!.getBoundingClientRect(),
      )
      return all.flatMap((li, i) => {
        const box = li.getBoundingClientRect(),
          words = [...li.querySelectorAll('h2, .when-it-was')].map((e) => {
            const r = document.createRange()
            r.selectNodeContents(e)
            return r.getBoundingClientRect()
          })
        return [
          ...words
            .filter((r) => r.left < box.left || r.right > box.right)
            .map(() => li.textContent + ' is too wide'),
          ...(words[0].right > words[1].left &&
          words[0].bottom > words[1].top + 2 &&
          words[1].bottom > words[0].top + 2
            ? [li.textContent + ' runs into its date']
            : []),
          ...at
            .filter((b) => Math.abs(b.top - at[i].top) < 2)
            .filter((b) => Math.abs(b.bottom - at[i].bottom) > 1)
            .map(() => li.textContent + ' ends higher or lower'),
        ]
      })
    })
    expect(bad, width + ' wide').toEqual([])
  }
})
test('a time opens with the night that stood for it', async ({ page }) => {
  await open(page, '#/explore')
  await page.getByRole('link', { name: /^Medieval world/ }).click()
  await expect(page).toHaveURL(/#\/time\/medieval$/)
  await expect(page.locator('.stand figure')).toContainText('Angkor Wat')
  await expect(page.locator('.stand img')).toHaveCount(0)
  await expect(page.locator('.next-times .lights')).toHaveCount(2)
})
test('five words lead through the Library, one page at a time', async ({
  page,
}) => {
  await open(page, '#/explore')
  const words = page.getByRole('navigation', { name: 'Library' })
  await expect(words.getByRole('link')).toHaveText([
    'Times',
    'Civilizations',
    'Tours',
    'Pictures',
    'Compare',
  ])
  for (const [name, part] of [
    ['Civilizations', '.outlined li'],
    ['Tours', '.covers li'],
    ['Pictures', '.wall li'],
    ['Compare', '.tiles li'],
    ['Times', '.times li'],
  ]) {
    await words.getByRole('link', { name }).click()
    await expect(page.locator('h1')).toHaveText(name)
    await expect(words.locator('[aria-current]')).toHaveText(name)
    await expect(page.locator(part).first()).toBeVisible()
  }
})
test('the choices show one part of a page at a time', async ({ page }) => {
  await open(page, '#/people')
  const names = page.locator('.outlined b'),
    choose = (name: string) =>
      page
        .locator('.choices')
        .getByRole('button', { name, exact: true })
        .click()
  await expect(names).toHaveCount(12)
  await choose('Africa')
  await expect(page).toHaveURL(/in=Africa/)
  await expect(names.filter({ hasText: 'Mali Empire' })).toBeVisible()
  await expect(names.filter({ hasText: 'Ancient Rome' })).toHaveCount(0)
  await choose('All 74')
  await expect(names).toHaveCount(74)
  await expect(page).toHaveURL(/in=all/)
  await page.reload()
  await expect(names).toHaveCount(74)
  // Every tour stands on one of the shelves.
  await page.goto('/#/tours')
  const titles = new Set<string>()
  for (const shelf of [
    'Great events',
    'Ideas',
    'Around the world',
    'In pictures',
  ]) {
    await choose(shelf)
    await expect(
      page.locator('.choices [aria-pressed=true]').first(),
    ).toHaveText(shelf)
    for (const t of await page.locator('.covers b').allTextContents())
      titles.add(t)
  }
  expect(titles.size).toBe(tours.length + journeys.length)
})
test('each guided tour shows its places on a map of its own', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, columns] of [
    [1280, 4],
    [820, 2],
    [360, 1],
  ]) {
    await page.setViewportSize({ width, height: 800 })
    for (const on of ['history', 'ideas', 'places']) {
      await open(page, '#/tours?on=' + on)
      const maps = page.locator('.voyage')
      // No object stands for a tour.
      await expect(page.locator('.covers .cutout')).toHaveCount(0)
      const count = await maps.count()
      for (let i = 0; i < count; i++) {
        await maps.nth(i).scrollIntoViewIfNeeded()
        await expect(maps.nth(i)).toHaveClass(/lit-up/)
        await expect
          .poll(() =>
            maps
              .nth(i)
              .locator('img')
              .evaluate((e: HTMLImageElement) => e.naturalWidth),
          )
          .toBe(960)
      }
      const seen = await page.locator('.covers li').evaluateAll((all) =>
        all.map((li) => {
          const map = li.querySelector('.voyage')!.getBoundingClientRect(),
            dots = [...li.querySelectorAll('circle:not(.gleaming)')],
            title = li.querySelector('b')!.textContent
          return {
            left: Math.round(map.left),
            title,
            dots: dots.length,
            // Every stop lies on the map, away from its edge.
            lost: dots.filter((d) => {
              const r = d.getBoundingClientRect()
              return (
                r.left < map.left ||
                r.right > map.right ||
                r.top < map.top ||
                r.bottom > map.bottom
              )
            }).length,
          }
        }),
      )
      for (const s of seen) {
        // Stops in one city share a dot.
        const ids = tours.find((t) => t.title === s.title)!.ids
        expect(s.dots, s.title!).toBeGreaterThan(ids.length / 2)
        expect(s.dots, s.title!).toBeLessThanOrEqual(ids.length)
        expect(s.lost).toBe(0)
      }
      expect(new Set(seen.map((s) => s.left)).size).toBe(columns)
    }
  }
})
test('the pictures hang by time, place, subject and colour', async ({
  page,
}) => {
  await open(page, '#/pictures')
  const wall = page.locator('.wall [data-work]'),
    lit = page.locator('.choices [aria-pressed=true]')
  await expect(lit).toHaveText('Highlights')
  await expect(wall).toHaveCount(24)
  const by = page.getByRole('combobox', { name: 'Arrange the pictures' })
  await by.selectOption('By place')
  await expect(lit).toHaveText('Africa')
  await by.selectOption('By colour')
  await expect(lit).toHaveCount(0)
  await expect(wall).toHaveCount(427)
  // An older link to one subject.
  await page.goto('/#/pictures?category=8')
  await expect(lit).toHaveText('War and diplomacy')
  await page
    .getByRole('searchbox', { name: 'Find a picture' })
    .fill('nefertiti')
  await expect(lit).toHaveCount(0)
  await expect(wall.first()).toContainText(/Nefertiti/)
  await page.locator('.choices').getByRole('button').nth(1).click()
  await expect(
    page.getByRole('searchbox', { name: 'Find a picture' }),
  ).toHaveValue('')
})
test('Compare leads to six pages that lead back', async ({ page }) => {
  await open(page, '#/compare')
  const doors = page.locator('.tiles a')
  await expect(doors).toHaveCount(6)
  for (const name of await doors.locator('h2').allTextContents()) {
    await doors.filter({ hasText: name }).click()
    await expect(page.locator('.crumb')).toHaveText('Compare')
    await page.locator('.crumb').click()
    await expect(page.locator('h1')).toHaveText('Compare')
  }
})
