import { expect, test, type Page } from '@playwright/test'
import moments from '../src/time/moments.json' with { type: 'json' }
import { ageOf } from '../src/time/ages.ts'
import { timeline } from '../src/dates.ts'
import { slices, sliceAt } from '../src/world/slices.ts'
import { touching } from './clear.ts'
import { mapped, open, risen, tools, watch } from './open.ts'

const front = 'Five thousand years of history on one globe'
test('every slice of the first Earth is a survey of its own date', () => {
  expect(slices.every((s) => timeline.includes(s.year))).toBe(true)
  // Time goes one way round, and the slices leave no gap.
  slices.forEach((s, i) => {
    const next = slices[(i + 1) % slices.length]
    // Every date has the same room.
    expect(s.east - s.west).toBe(360 / slices.length)
    if (i < slices.length - 1) {
      expect(next.year).toBeGreaterThan(s.year)
      expect(next.east).toBe(s.west)
    } else expect(next.east).toBe(s.west + 360)
    expect(sliceAt((s.west + s.east) / 2)).toBe(s)
    expect(sliceAt((s.west + s.east) / 2 + 360)).toBe(s)
  })
  // Every slice wears another age.
  expect(new Set(slices.map((s) => ageOf(s.year))).size).toBe(slices.length)
})
test('the front page has a name, a line, a door and nothing to play', async ({
  page,
}) => {
  const bad = watch(page)
  await open(page)
  await risen(page)
  const main = page.locator('main')
  await expect(main.locator('h1')).toHaveText('Earth Through Time')
  await expect(main.getByText(front)).toBeVisible()
  await expect(main.getByRole('button')).toHaveText(['Open the map'])
  // Nothing to look at but the Earth and its ring.
  await expect(main.locator('img, svg:not(.ring)')).toHaveCount(0)
  await expect(page.locator('.numeral')).toHaveCount(0)
  await main.getByRole('button').click()
  await expect(page).toHaveURL(/#\/at\/-3000$/)
  await mapped(page)
  await expect(page.locator('.horizon, .banner, .halo')).toHaveCount(0)
  // The stars stay, fainter than before.
  await expect(page.locator('.night.faint')).toHaveCount(1)
  await expect(page.locator('.numeral')).toHaveText('3000BCE')
  await expect(page.getByRole('button', { name: 'Play history' })).toBeVisible()
  expect(bad).toEqual([])
})
// Where the year of a slice stands, once it has come to rest.
const tag = async (page: Page, name: string) => {
  const box = (await page
    .getByRole('link', { name, exact: true })
    .boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
test('a click on a slice opens the map of its time', async ({ page }) => {
  await open(page)
  for (const [name, year] of [
    ['800 CE', 800],
    ['450 CE', 450],
    ['117 CE', 117],
  ] as const)
    for (const up of [0, 90]) {
      await risen(page)
      const { x, y } = await tag(page, name)
      // The year stands on the ring, and its slice lies nearer to the middle.
      await page.mouse.click(x + (640 - x) * (up / 300), y - up)
      await expect(page).toHaveURL(new RegExp(`#/at/${year}$`))
      await mapped(page)
      await page.goBack()
    }
})
test('the first Earth begins with four years, also on a phone', async ({
  page,
}) => {
  for (const [width, height] of [
    [393, 751],
    [360, 640],
    [320, 568],
    [820, 1180],
    [1280, 800],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page)
    await risen(page)
    for (const year of [117, 450, 800, 1450])
      await expect(
        page.locator(`.years li.there a[href="#/at/${year}"]`),
        width + ' wide',
      ).toBeVisible()
    expect(await page.evaluate(touching)).toEqual([])
  }
})
test('a hand turns the first Earth and opens nothing by it', async ({
  page,
}) => {
  await open(page)
  await risen(page)
  const before = await tag(page, '800 CE')
  await page.mouse.move(before.x, before.y)
  await page.mouse.down()
  await page.mouse.move(before.x + 120, before.y + 5, { steps: 6 })
  await page.mouse.up()
  await expect
    .poll(async () => (await tag(page, '800 CE')).x - before.x)
    .toBeGreaterThan(60)
  await page.waitForTimeout(300)
  await expect(page.locator('.horizon')).toBeAttached()
  // A swipe upwards wants to go on.
  const now = await tag(page, '800 CE')
  await page.mouse.move(now.x, now.y)
  await page.mouse.down()
  await page.mouse.move(now.x + 6, now.y - 160, { steps: 6 })
  await page.mouse.up()
  await expect(page).toHaveURL(/#\/at\/800$/)
})
test('the line on the front page keeps clear of the Earth', async ({
  page,
}) => {
  await open(page)
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [1199, 900],
    [1024, 768],
    [844, 390],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height })
    await risen(page)
    const far = await page.evaluate(() => {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('.lead p')!)
      const words = range.getBoundingClientRect(),
        // The light behind the Earth is 3.2 times as wide as half of it.
        light = document.querySelector('.halo')!.getBoundingClientRect(),
        x = light.x + light.width / 2,
        y = light.y + light.height / 2,
        near = Math.min(words.bottom, Math.max(words.top, y))
      return Math.hypot(x - words.right, y - near) - light.width / 3.2
    })
    expect(far, `${width} by ${height}`).toBeGreaterThan(3)
  }
})
test('the whole Earth stands between the name and the line', async ({
  page,
}) => {
  await open(page)
  for (const [width, height] of [
    [411, 777],
    [390, 844],
    [320, 568],
    [820, 1180],
  ]) {
    await page.setViewportSize({ width, height })
    await risen(page)
    const [above, below, aside] = await page.evaluate(() => {
      const light = document.querySelector('.halo')!.getBoundingClientRect(),
        y = light.y + light.height / 2,
        r = light.width / 3.2
      return [
        // The last line of the name has nothing below its feet.
        y -
          r -
          document.querySelector('.banner')!.getBoundingClientRect().bottom,
        document.querySelector('.lead p')!.getBoundingClientRect().top - y - r,
        innerWidth / 2 - r,
      ]
    })
    const at = `${width} by ${height}`
    expect(above, at).toBeGreaterThan(-20)
    expect(below, at).toBeGreaterThan(8)
    expect(aside, at).toBeGreaterThan(width * 0.08)
  }
})
test('the first Earth stands still when motion is reduced', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await open(page)
  await risen(page)
  const at = () =>
      page
        .locator('.years li')
        .evaluateAll((all) =>
          all.map((e) => (e as HTMLElement).style.transform),
        ),
    rest = await at()
  await page.waitForTimeout(1500)
  expect(await at()).toEqual(rest)
})
test('the first Earth turns by itself and rests on a slow device', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 320, height: 568 })
  // The planet reads the time of its pictures, so they can seem to come fast or
  // slowly on any machine.
  await page.addInitScript(() => {
    const own = window as unknown as { step: number },
      real = requestAnimationFrame.bind(window)
    let now = 0,
      seen = 0
    own.step = 90
    window.requestAnimationFrame = (f) =>
      real((t) => {
        if (t !== seen) now += own.step
        seen = t
        f(now)
      })
  })
  const step = (ms: number) =>
      page.evaluate(
        (n) => void ((window as unknown as { step: number }).step = n),
        ms,
      ),
    at = () =>
      page
        .locator('.years li')
        .evaluateAll((all) =>
          all.map((e) => (e as HTMLElement).style.transform).join(),
        ),
    moves = async () => {
      const was = await at()
      await page.waitForTimeout(700)
      return was !== (await at())
    }
  await open(page)
  await risen(page)
  // It was slow while everything loaded, and gets another chance.
  await step(16)
  await expect.poll(moves).toBe(true)
  await page.waitForTimeout(2000)
  expect(await moves()).toBe(true)
  expect(await moves()).toBe(true)
  await step(90)
  await expect.poll(moves).toBe(false)
})
test('the keyboard brings every slice to the front', async ({ page }) => {
  await open(page)
  await risen(page)
  const years = page.locator('.years a')
  await expect(years).toHaveCount(slices.length)
  await page
    .getByRole('link', { name: 'Search' })
    .or(page.getByRole('button', { name: 'Search' }))
    .focus()
  for (const { year } of slices) {
    await page.keyboard.press('Tab')
    const here = page.locator('.years a:focus')
    await expect(here).toHaveAttribute('href', `#/at/${year}`)
    await expect
      .poll(async () => {
        const b = (await here.boundingBox())!
        return Math.abs(b.x + b.width / 2 - 640)
      })
      .toBeLessThan(8)
    await expect(page.locator('.years li.there a:focus')).toBeVisible()
  }
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/at\/2000$/)
})
test('a slice without its map says so and can be asked for again', async ({
  page,
}) => {
  await page.route(/\/maps\/clio-800-/, (r) => r.abort())
  await open(page)
  await risen(page)
  const missing = page.locator('.years li', { hasText: '800 CE' })
  await expect(page.getByRole('alert')).toContainText(
    'The map for 800 CE did not load',
  )
  await expect(missing).not.toHaveClass(/there/)
  await page.unroute(/\/maps\/clio-800-/)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(missing).toHaveClass(/there/)
  await expect(page.getByRole('alert')).toBeHidden()
})
test('the door in the menu leads back to the map as it was left', async ({
  page,
}) => {
  await open(page, '#/at/1500')
  await mapped(page)
  const doors = page.getByRole('navigation', { name: 'Main' })
  await page.getByRole('slider', { name: 'Year' }).press('End')
  await doors.getByRole('link', { name: 'Library' }).click()
  await doors.getByRole('link', { name: 'Map', exact: true }).click()
  await expect(page).toHaveURL(/#\/at\/today$/)
})
// On a phone the dates are a tape. The first one stands at the start of the
// screen, the last one at its end, and in between the mark is in the middle.
test('a finger slides the dates of a phone past the mark', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '#/at/-3000')
  const bed = page.getByRole('slider', { name: 'Year' }),
    where = (s: string) =>
      page.evaluate((s) => {
        const r = document.querySelector(s)!.getBoundingClientRect()
        return { left: r.left, right: innerWidth - r.right }
      }, s),
    // The date and its age keep the same margin as the year above them.
    stands = async (side: 'left' | 'right') => {
      for (const s of ['.stop.now b', '.eras .lit span'])
        await expect
          .poll(async () => Math.abs((await where(s))[side] - 16))
          .toBeLessThan(2)
    },
    middle = () =>
      expect
        .poll(async () => {
          const { left, right } = await where('.stop.now')
          return Math.abs(left - right)
        })
        .toBeLessThan(5)
  await stands('left')
  // At the first and the last date the line runs on to the edge.
  const ends = (which: 'first' | 'last') =>
    page.evaluate((w) => {
      const age = document.querySelector(`.age:${w}-child`)!,
        r = age.getBoundingClientRect(),
        c = getComputedStyle(age, '::before')
      return w === 'first'
        ? r.left + parseFloat(c.left)
        : innerWidth - r.right + parseFloat(c.right)
    }, which)
  expect(await ends('first')).toBeLessThanOrEqual(0)
  const { y, height } = (await bed.boundingBox())!,
    line = y + height / 2
  // The tape stays under the finger, also where the mark is on its way to the
  // middle. It is held there, so that it does not roll.
  const before = (await where('.tape')).left
  await page.mouse.move(300, line)
  await page.mouse.down()
  await page.mouse.move(230, line, { steps: 12 })
  await page.waitForTimeout(150)
  expect(Math.abs((await where('.tape')).left - before + 70)).toBeLessThan(2)
  await page.mouse.up()
  await expect(page).toHaveURL(/#\/at\/-1500$/)
  // The next date is a tap away, and so is another age.
  await page.waitForTimeout(600)
  const next = await page.evaluate(() => {
    const r = document.querySelector('.stop.now')!.getBoundingClientRect()
    return r.right + r.width / 2
  })
  await page.mouse.click(next, line)
  await expect(page).toHaveURL(/#\/at\/-1000$/)
  await page.getByRole('button', { name: 'Medieval world' }).click()
  await expect(page).toHaveURL(/#\/at\/650$/)
  await middle()
  await page.goto('/#/at/today')
  await stands('right')
  expect(await ends('last')).toBeLessThanOrEqual(0)
  // Neighbouring dates never touch.
  for (const to of ['-3000', '-500', '1650', 'today']) {
    await page.goto('/#/at/' + to)
    await expect(page.locator('.stop.now')).toHaveCount(1)
    expect(
      await page.evaluate(() => {
        const r = [...document.querySelectorAll('.stop b')].map((b) =>
          b.getBoundingClientRect(),
        )
        return r.filter((b, i) => i && b.left < r[i - 1].right + 4).length
      }),
    ).toBe(0)
  }
})
test('the timeline works from the keyboard and says its date', async ({
  page,
}) => {
  await open(page, '#/at/1200')
  await mapped(page)
  const year = page.getByRole('slider', { name: 'Year' })
  await year.focus()
  await year.press('Home')
  await expect(year).toHaveAttribute('aria-valuetext', /^3000\sBCE$/)
  await year.press('End')
  await expect(year).toHaveAttribute('aria-valuetext', 'Today')
  await year.press('ArrowLeft')
  await expect(year).toHaveAttribute('aria-valuetext', /^2019\sCE$/)
  await expect(page).toHaveURL(/#\/at\/2019$/)
})
test('a year without a survey opens the closest one and says so', async ({
  page,
}) => {
  await open(page, '#/at/1234')
  await mapped(page)
  await expect(page.locator('main [role=status]').first()).toHaveText(
    /^12\d\d\sCE, \d+ mapped areas$/,
  )
  await expect(page).toHaveTitle(/^12\d\d\sCE/)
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
    .getByRole('button', { name: 'Open the map' })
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
  await page.getByRole('link', { name: /^The big picture/ }).click()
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
  await page.getByRole('button', { name: 'Map tools' }).click()
  await page.getByRole('button', { name: 'List of all events' }).click()
  const panel = page.locator('.panel')
  await expect(panel.locator('a[href*="event="]')).toHaveCount(moments.length)
  await panel.getByRole('link', { name: /Black Death/ }).click()
  await expect(page).toHaveURL(/event=plague$/)
})
// The panel stands inside the window on every screen, and the way on from it is
// a quiet row. Only one button in it is filled with gold.
test('an open event keeps its panel in sight and its way on quiet', async ({
  page,
}) => {
  for (const [width, height] of [
    [1440, 900],
    [820, 1180],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page, '#/at/1500?event=columbus')
    const panel = page.locator('.panel'),
      next = panel.locator('.turns .leads-on')
    await expect(panel.locator('.solid')).toHaveCount(1)
    await expect(panel.locator('.solid')).toHaveText('Read more')
    await expect(next).toContainText('Vasco da Gama')
    const box = (await panel.boundingBox())!
    expect(box.width).toBeGreaterThan(300)
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    await next.hover()
    await expect(next).toHaveCSS('text-decoration-line', 'none')
    await expect(next).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  }
})
