import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { hall, rooms } from '../src/time/rooms.ts'
import { mapped, open, risen } from './open.ts'

// Things that once went wrong: moving through the pages quickly, coming back to
// them, and changing the window on the way.
const doors = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const go = (page: Page, hash: string) =>
  page.evaluate((to) => void (location.hash = to), hash)
// The share of the window that looks different in two pictures of it.
async function unlike(a: Buffer, b: Buffer) {
  const [x, y] = await Promise.all(
    [a, b].map((p) => sharp(p).removeAlpha().raw().toBuffer()),
  )
  expect(x.length).toBe(y.length)
  let n = 0
  for (let i = 0; i < x.length; i += 3)
    if (
      Math.abs(x[i] - y[i]) > 40 ||
      Math.abs(x[i + 1] - y[i + 1]) > 40 ||
      Math.abs(x[i + 2] - y[i + 2]) > 40
    )
      n++
  return n / (x.length / 3)
}

test('every way back to the front page finds the same Earth', async ({
  page,
}) => {
  await open(page)
  await risen(page)
  await page.waitForLoadState('networkidle')
  // The slices beyond the pole come last.
  let first = await page.screenshot()
  await expect
    .poll(async () => {
      const was = first
      await page.waitForTimeout(400)
      first = await page.screenshot()
      return unlike(was, first)
    })
    .toBeLessThan(1e-4)
  const start = page.getByRole('button', { name: 'Open the map' }),
    same = async () => {
      await risen(page)
      await expect(page.locator('html')).toHaveAttribute('data-age', 'cover')
      await expect
        .poll(async () => unlike(first, await page.screenshot()))
        .toBeLessThan(0.01)
    }
  await start.click()
  await mapped(page)
  await page.getByRole('link', { name: /home/ }).click()
  await same()
  // Start was a step, so Back takes it again.
  await start.click()
  await mapped(page)
  await page.goBack()
  await same()
  // Also from a page that shows no globe at all.
  await go(page, '#/play/alive')
  await expect(page.locator('h1')).toHaveText('Everyone alive')
  await page.goBack()
  await same()
})
test('the front page follows the height of the window', async ({
  page,
  browser,
  baseURL,
}) => {
  await page.setViewportSize({ width: 411, height: 777 })
  await open(page)
  await risen(page)
  const size = { width: 411, height: 700 },
    fresh = await browser.newPage({
      baseURL,
      viewport: size,
      reducedMotion: 'reduce',
    })
  await open(fresh)
  await risen(fresh)
  // The bars of a browser on a phone come and go like this.
  await page.setViewportSize(size)
  await expect
    .poll(async () => unlike(await page.screenshot(), await fresh.screenshot()))
    .toBeLessThan(0.01)
  await fresh.close()
})
test('someone in a hurry can start while the Earth still comes in', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  await page.getByRole('button', { name: 'Open the map' }).click()
  await mapped(page)
  await expect(page.locator('.horizon, .banner, .halo')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-age', 'blue')
  // No slice comes late and covers the map.
  await page.waitForTimeout(800)
  await expect(page.locator('html')).toHaveAttribute('data-age', 'blue')
})
test('the door to the map leads on from the opening', async ({ page }) => {
  await open(page)
  await risen(page)
  await doors(page).getByRole('link', { name: 'Map', exact: true }).click()
  await expect(page).toHaveURL(/#\/at\/-3000$/)
  await expect(page.locator('.horizon')).toHaveCount(0)
})
test('the wheel that starts the map does not zoom it as well', async ({
  page,
}) => {
  await open(page)
  await risen(page)
  // The slice of 450 lies under the pointer.
  await page.mouse.move(700, 500)
  // One turn of a real wheel sends many events, however busy the page is.
  await Promise.all(Array.from({ length: 6 }, () => page.mouse.wheel(0, -300)))
  await expect(page).toHaveURL(/#\/at\/450$/)
  await mapped(page)
  await page.waitForTimeout(500)
  await expect(page.locator('.world.close')).toHaveCount(0)
})
for (const [how, close] of [
  [
    'The cross',
    (page: Page) =>
      page.getByRole('button', { name: 'Close', exact: true }).click(),
  ],
  ['Escape', (page: Page) => page.keyboard.press('Escape')],
  ['Back', (page: Page) => page.goBack()],
] as const)
  test(`${how} closes a panel and leaves no step behind`, async ({ page }) => {
    await open(page, '#/explore')
    await go(page, '#/at/1500')
    await mapped(page)
    await page.getByRole('link', { name: /Columbus reaches/ }).click()
    const panel = page.locator('.panel')
    // The next one stays the same step.
    await panel.getByRole('button', { name: /^Next/ }).click()
    await expect(page).toHaveURL(/event=gama$/)
    await close(page)
    await expect(panel).toHaveCount(0)
    await expect(page).toHaveURL(/#\/at\/1500$/)
    await page.goBack()
    await expect(page).toHaveURL(/#\/explore$/)
  })
test('an event opened while history plays stays open', async ({ page }) => {
  await open(page, '#/at/1500')
  await mapped(page)
  await page.getByRole('button', { name: 'Play history' }).click()
  await page.getByRole('link', { name: /Columbus reaches/ }).click()
  await expect(page.locator('.panel')).toBeVisible()
  await page.waitForTimeout(3600)
  await expect(page).toHaveURL(/#\/at\/1500\?event=columbus$/)
  await expect(page.locator('.panel')).toBeVisible()
})
test('a map that does not come takes the old borders away', async ({
  page,
}) => {
  await open(page, '#/at/1200')
  await mapped(page)
  const at = [690, 250] as const
  await page.mouse.click(...at)
  await expect(page).toHaveURL(/#\/at\/1200\/\d+$/)
  await page.goBack()
  await expect(page.locator('.panel')).toHaveCount(0)
  await page.route(/\/(maps|history)\//, (r) => r.abort())
  await go(page, '#/at/1914')
  await expect(page.getByRole('alert')).toContainText('did not load')
  await page.mouse.click(...at)
  await page.waitForTimeout(400)
  await expect(page).toHaveURL(/#\/at\/1914$/)
})
test('pages that cover the planet ask for no map and keep their colours', async ({
  page,
}) => {
  const age = () => page.locator('html').getAttribute('data-age'),
    pages = [
      ['#/play/size', 'Which one was bigger?'],
      ['#/play/alive', 'Everyone alive'],
      ['#/people', 'Civilizations'],
      ['#/time/medieval', 'Medieval world'],
    ] as const,
    own: Record<string, string | null> = {}
  for (const [to, title] of pages) {
    await open(page, to)
    await expect(page.locator('h1')).toHaveText(title)
    own[to] = await age()
    await page.goto('about:blank')
  }
  const asked: string[] = []
  page.on('request', (r) => {
    if (/\/(maps|history)\//.test(r.url())) asked.push(r.url())
  })
  await open(page, '#/at/1960')
  await mapped(page)
  // This map, and the ones before and after it.
  await expect.poll(() => new Set(asked).size).toBe(3)
  asked.length = 0
  for (const [to, title] of pages) {
    await go(page, to)
    await expect(page.locator('h1')).toHaveText(title)
    await expect.poll(age).toBe(own[to])
  }
  expect(asked).toEqual([])
  // The map takes its own colours back.
  await go(page, '#/at/1960')
  await mapped(page)
  await expect.poll(age).not.toBe(own['#/time/medieval'])
})
test('a page opened by its link does not flash the colours of the map', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const worn: string[] = [],
      set = CSSStyleDeclaration.prototype.setProperty
    CSSStyleDeclaration.prototype.setProperty = function (k, v, p) {
      if (k === '--ground' && worn.at(-1) !== v) worn.push(v!)
      set.call(this, k, v, p)
    }
    Object.assign(window, { worn })
  })
  // All of them share one night, so their ground never changes.
  for (const to of ['#/people', '#/play/today', '#/surprise/event/hannibal']) {
    await page.goto('about:blank')
    await open(page, to)
    await expect(page.locator('main h1')).toBeVisible()
    await page.waitForTimeout(600)
    const worn = await page.evaluate(
      () => (window as unknown as { worn: string[] }).worn,
    )
    expect(worn, to).toEqual([hall.ground])
  }
})
// The right colours are there before the script is, so nothing else flashes by.
test('every page lies in one night, from the first moment', async ({
  page,
}) => {
  await page.route(/\/assets\/index-[^/]+\.js$/, () => {})
  const wall = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const css = (hex: string) =>
    `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
  for (const to of ['', '#/', '#/explore', '#/play', '#/at/1650']) {
    await page.goto('about:blank')
    await page.goto('/' + to, { waitUntil: 'commit' })
    await expect.poll(wall, to).toBe(css(hall.ground))
  }
  await page.unrouteAll({ behavior: 'ignoreErrors' })
  // The sky of the front page has a style of its own, and stays for the map.
  await page.goto('about:blank')
  await open(page, '')
  await expect(page.locator('.night')).toHaveCSS('position', 'absolute')
  await page.goto('about:blank')
  await open(page, '#/at/1650')
  await expect(page.locator('.night.faint')).toHaveCount(1)
  const room = rooms.find((r) => r.id === 'cochineal')!
  await expect.poll(wall).toBe(css(room.ground))
  // The map takes a breath of its age, and no other page does.
  await go(page, '#/time/exploration')
  await expect.poll(wall).toBe(css(hall.ground))
  await go(page, '#/at/1650')
  await expect.poll(wall).toBe(css(room.ground))
  // From any of them to the pages it is a small step.
  const deep = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  for (const r of rooms)
    deep(r.ground).forEach((n, i) =>
      expect(Math.abs(n - deep(hall.ground)[i]), r.id).toBeLessThan(20),
    )
})
test('a picture leads to its story in one step', async ({ page }) => {
  await open(page, '#/pictures?q=giza')
  await page.locator('[data-work="wm-513206ed7ae1"]').click()
  const box = page.getByRole('dialog')
  await box.getByRole('link', { name: /^More from/ }).click()
  await expect(page).toHaveURL(/#\/profile\/\w+$/)
  await expect(box).toHaveCount(0)
  await page.goBack()
  await expect(box).toBeVisible()
  await page.goBack()
  await expect(box).toHaveCount(0)
  await expect(page).toHaveURL(/#\/pictures\?q=giza$/)
})
test('a country opens as a step and is never compared with itself', async ({
  page,
}) => {
  await open(page, '#/numbers/SP.DYN.LE00.IN')
  const page0 = page.url()
  await page.locator('.ends button').first().click()
  const panel = page.locator('.panel'),
    name = (await panel.locator('h2').textContent())!,
    other = panel.getByRole('combobox', { name: 'Compare with' })
  await expect(other.getByRole('option', { name, exact: true })).toHaveCount(0)
  const code = page.url().match(/IN\/(\w{3})/)![1]
  await go(page, `#/numbers/SP.DYN.LE00.IN/${code}/2000?with=${code}`)
  await expect(panel).toBeVisible()
  await expect(other).toHaveValue('')
  await page.goBack()
  await page.goBack()
  await expect(panel).toHaveCount(0)
  expect(page.url()).toContain(page0)
})
test('the next question and a new choice keep the focus', async ({ page }) => {
  await open(page, '#/play/size')
  await page.locator('.sides button').first().click()
  await expect(page.getByRole('button', { name: 'Next pair' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toBeFocused()
  await go(page, '#/compare?tab=societies')
  const first = page.getByRole('combobox').first()
  await first.focus()
  await first.selectOption({ label: 'Inca Empire' })
  await expect(page.locator('.lives h2').first()).toHaveText('Inca Empire')
  await expect(first).toBeFocused()
})
test('a name from the list of changes is shown on the map', async ({
  page,
}) => {
  await open(page, '#/compare?tab=maps&x=1914&y=1925')
  const button = page.locator('.changes'),
    list = page.getByRole('region', { name: 'What changed' }),
    divider = page.getByRole('slider', { name: /^Divider/ }),
    middle = async () => {
      const b = (await button.boundingBox())!
      return Math.round(b.x + b.width / 2)
    }
  await expect(button).toHaveText('What changed')
  expect(await middle()).toBe(640)
  // It stays where it is under the pointer.
  await button.hover()
  await expect.poll(middle).toBe(640)
  await button.click()
  await expect(list).toBeVisible()
  await list.getByRole('button', { name: 'Ottoman Empire' }).click()
  // The list made room, and the side with the name is the wider one.
  await expect(list).toBeHidden()
  await expect(button).toBeFocused()
  await expect(divider).toHaveAttribute('aria-valuenow', '78')
  await button.click()
  await expect(list).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(list).toBeHidden()
  await expect(button).toBeFocused()
})
test('quick steps through time do not flood the address bar', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const write = history.replaceState.bind(history),
      count = window as unknown as { writes: number }
    count.writes = 0
    history.replaceState = (...a: Parameters<typeof write>) => {
      count.writes++
      write(...a)
    }
  })
  await open(page, '#/at/-3000')
  await mapped(page)
  // Faster than any key repeats, so that a slow machine counts the same.
  await page.getByRole('slider', { name: 'Year' }).evaluate(async (e) => {
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowRight'])
      for (let i = 0; i < 40; i++) {
        e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
        // The page takes note of each one before the next.
        await null
      }
  })
  await expect(page).toHaveURL(/#\/at\/1945$/)
  await mapped(page)
  // Safari allows about a hundred in half a minute.
  expect(
    await page.evaluate(() => (window as unknown as { writes: number }).writes),
  ).toBeLessThan(60)
  await page.reload()
  await expect(page.locator('h1')).toContainText('1945')
})
// Seen on 24 December 2026, seconds after an update: the page without its
// styles, because the server had only the files of the next version.
for (const kind of ['css', 'js'])
  test(`the page loads again when its first ${kind} file is missing`, async ({
    page,
  }) => {
    let asked = 0
    await page.route('**/assets/index-*.' + kind, (route) =>
      asked++ ? route.continue() : route.fulfill({ status: 404 }),
    )
    await page.goto('./#/at/1650')
    await expect(page.locator('.numeral.corner')).toBeVisible()
    await expect(page.locator('.numeral.corner')).toHaveCSS(
      'position',
      'absolute',
    )
    expect(asked).toBe(2)
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('ett-first')))
      .toBeNull()
  })
test('a first file that stays away is asked for four times', async ({
  page,
}) => {
  let asked = 0
  await page.route('**/assets/index-*.css', (route) => {
    asked++
    return route.fulfill({ status: 404 })
  })
  await page.goto('./#/about')
  await expect.poll(() => asked, { timeout: 60000 }).toBe(4)
  // Then the text is shown as it is, and nothing loads again.
  await expect(page.locator('h1')).toBeVisible()
  await page.waitForTimeout(2500)
  expect(asked).toBe(4)
})
