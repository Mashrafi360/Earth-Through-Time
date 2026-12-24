import { expect, test, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'
import sharp from 'sharp'
import { mapped, open, risen } from './open.ts'

// How things look beside each other: nothing hidden, nothing written over
// anything else, and no page that changes the looks of another one.

// The place and the looks of everything on the page.
const read = (page: Page) =>
  page.evaluate(() => {
    const all: Record<string, string> = {}
    for (const e of document.querySelectorAll('#root *')) {
      const c = getComputedStyle(e),
        r = e.getBoundingClientRect(),
        path: string[] = []
      if (c.display === 'none' || !r.width) continue
      for (let x: Element | null = e; x && x.id !== 'root'; x = x.parentElement)
        path.unshift(
          x.tagName.toLowerCase() +
            [...(x.parentElement?.children ?? [])].indexOf(x),
        )
      all[path.join(' ')] = [
        (typeof e.className === 'string' && e.className) || e.tagName,
        ...[r.x, r.y, r.width, r.height].map(Math.round),
        c.display,
        c.color,
        c.backgroundColor,
        c.fontSize,
        c.fontWeight,
        c.opacity,
        c.zIndex,
      ].join(' ')
    }
    return all
  })
// Each page, a sign that it is there, and what to open on it.
type Look = [string, string, ((page: Page) => Promise<void>)?]
const looks: Look[] = [
  ['#/at/1500?event=columbus', '.panel'],
  ['#/at/-3000?event=writing&tour=big', '.panel'],
  ['#/at/-3000?show=events', '.panel li'],
  ['#/at/1280?thing=met-444408', '.panel img'],
  [
    '#/numbers',
    '.swarm circle',
    (page) => page.getByRole('button', { name: 'About the data' }).click(),
  ],
  ['#/compare?tab=maps&x=1914&y=1925', '.when'],
  ['#/compare?tab=places', '.city'],
  ['#/compare?tab=societies', '.lives h2'],
  [
    '#/play/size',
    '.sides button',
    (page) => page.locator('.sides button').first().click(),
  ],
  ['#/play', '.arcade'],
  ['#/play/today', '.answers button'],
  ['#/compare', '.is-scale path'],
  ['#/compare?tab=scale', '.sizes li path'],
  ['#/surprise/event/hannibal', '.retold .credit'],
  ['#/surprise/people/rome', '.shown-large path'],
  ['#/time/ancient', '.told-in-order img'],
  ['#/pictures', '.wall img'],
  ['#/tours', '.voyage circle'],
  ['#/time/never', 'h1'],
  ['#/profile/mali', '.sheet-of path'],
  ['#/event/taj', '.on-to a'],
  ['#/tours?path=wonders', '.frame img'],
  ['#/about', 'h1'],
  ['#/people', '.sign path'],
  ['#/explore', '.times'],
]
for (const [n, part] of [
  looks.slice(0, 8),
  looks.slice(8, 17),
  looks.slice(17),
].entries())
  test(`no page changes the looks of another one, part ${n + 1}`, async ({
    page,
  }) => {
    test.setTimeout(180_000)
    const styles = readdirSync('dist/assets').filter((f) => f.endsWith('.css'))
    expect(styles.length).toBeGreaterThan(5)
    // Someone who saves data gets the other pages only when they go there.
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'connection', {
        value: { saveData: true },
      }),
    )
    for (const [to, sign, act] of part) {
      await page.goto('about:blank')
      await open(page, to)
      await page.locator(sign).first().waitFor()
      await act?.(page)
      await page.waitForLoadState('networkidle')
      // The planet arrives on its own time, unless the page covers all of it.
      const covered = await page.evaluate(
        () => document.documentElement.style.getPropertyValue('--veil') === '0',
      )
      if (!covered) await expect(page.locator('.stage.unseen')).toHaveCount(0)
      let before = await read(page)
      await expect
        .poll(async () => {
          const was = before
          before = await read(page)
          return JSON.stringify(was) === JSON.stringify(before)
        })
        .toBe(true)
      // As if the reader had been on every other page and came back.
      const more = await page.evaluate(async (files) => {
        const here = [
            ...document.querySelectorAll<HTMLLinkElement>(
              'link[rel=stylesheet]',
            ),
          ].map((l) => l.href.split('/').at(-1)),
          rest = files.filter((f) => !here.includes(f))
        await Promise.all(
          rest.map(
            (f) =>
              new Promise((done) => {
                const l = document.createElement('link')
                l.rel = 'stylesheet'
                l.href = './assets/' + f
                l.onload = done
                document.head.append(l)
              }),
          ),
        )
        return rest.length
      }, styles)
      expect(more).toBeGreaterThan(3)
      const after = await read(page)
      expect(
        Object.keys(before)
          .filter((k) => before[k] !== after[k])
          .map((k) => `${before[k]} → ${after[k]}`)
          .slice(0, 5),
        to,
      ).toEqual([])
    }
  })
test('a wrong address says so in words that can be read', async ({ page }) => {
  for (const to of ['#/time/never', '#/play/never', '#/profile/never']) {
    await page.goto('about:blank')
    await open(page, to)
    const title = page.locator('h1')
    await expect(title).toBeVisible()
    // On top of the planet, and as large as other titles.
    expect(
      await title.evaluate((e) => {
        const r = e.getBoundingClientRect()
        return (
          document.elementFromPoint(r.x + 20, r.y + r.height / 2) === e &&
          parseFloat(getComputedStyle(e).fontSize) > 40
        )
      }),
      to,
    ).toBe(true)
  }
})

// A part of the page without some of its layers.
async function layer(
  page: Page,
  hidden: string,
  clip?: { x: number; y: number; width: number; height: number },
) {
  const style = await page.addStyleTag({
      content: `${hidden}{visibility:hidden!important}`,
    }),
    picture = await page.screenshot({ clip })
  await style.evaluate((e) => (e as Element).remove())
  return sharp(picture).removeAlpha().raw().toBuffer()
}
const far = (a: Buffer, b: Buffer, i: number) =>
  Math.max(...[0, 1, 2].map((c) => Math.abs(a[i + c] - b[i + c])))
const REST =
  '.stage>canvas:first-child,.letters,.halo,.night,main,main *,header,'
// The planet alone, once it stands still.
async function standing(page: Page, clip?: Parameters<typeof layer>[2]) {
  let now = await layer(page, REST + '.none', clip)
  await expect
    .poll(async () => {
      const was = now
      now = await layer(page, REST + '.none', clip)
      return was.equals(now)
    })
    .toBe(true)
  return now
}

// Where the planet is, without the air round it.
async function corner(page: Page) {
  const planet = await layer(page, REST + '.none'),
    none = await layer(page, REST + '.sphere'),
    { width, height } = page.viewportSize()!
  let left = width,
    top = height
  for (let i = 0; i < planet.length; i += 3)
    // The air round it is blue, so red tells where the globe begins.
    if (Math.abs(planet[i] - none[i]) > 72) {
      left = Math.min(left, (i / 3) % width)
      top = Math.min(top, Math.floor(i / 3 / width))
    }
  return { left, top }
}
type Clock = Window & {
  stopped?: boolean
  strayed?: boolean
  release: () => void
}
const starts: [number, number, string[]][] = [
  [
    1280,
    800,
    [
      '',
      '#/at/1500?event=columbus',
      '#/tours?path=wonders&item=giza',
      '#/numbers',
      '#/play/where',
    ],
  ],
  [411, 777, ['', '#/at/today?show=places', '#/about', '#/play/year']],
]
for (const [width, height, list] of starts)
  test(`the planet comes into sight in its place at ${width} by ${height}`, async ({
    page,
  }) => {
    test.setTimeout(240_000)
    await page.setViewportSize({ width, height })
    // The page stands still at the first picture that has a planet on it.
    await page.addInitScript(() => {
      const own = window as unknown as Clock,
        real = requestAnimationFrame.bind(window),
        held: FrameRequestCallback[] = []
      let hold = false,
        done = false
      window.requestAnimationFrame = (f) =>
        real((t) => (hold ? void held.push(f) : f(t)))
      own.release = () => {
        hold = false
        done = true
        held.splice(0).forEach((f) => real(f))
      }
      new MutationObserver(() => {
        // The front page names no year.
        if (location.hash === '' && document.querySelector('.numeral.corner'))
          own.strayed = true
        const stage = document.querySelector('.stage')
        if (stage && !done && !stage.classList.contains('waiting'))
          hold = own.stopped = true
      }).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class'],
      })
    })
    for (const to of list) {
      await page.goto('about:blank')
      await open(page, to)
      await page.waitForFunction(
        () => (window as unknown as Clock).stopped,
        null,
        { polling: 100 },
      )
      const first = await corner(page)
      await page.evaluate(() => (window as unknown as Clock).release())
      await page.waitForLoadState('networkidle')
      await standing(page)
      const last = await corner(page)
      expect(first.left, to).toBeLessThan(width)
      expect(Math.abs(first.left - last.left), to).toBeLessThan(4)
      expect(Math.abs(first.top - last.top), to).toBeLessThan(4)
      expect(
        await page.evaluate(() => (window as unknown as Clock).strayed),
      ).toBeFalsy()
    }
  })

// Chrome on a phone: svh is the window with the address bar in it and vh the one
// without. The bar changes nothing but the height of the window itself.
test('the planet stays with the words while the address bar comes and goes', async ({
  page,
}) => {
  test.setTimeout(180_000)
  const shown = 721,
    gone = 777
  await page.setViewportSize({ width: 411, height: gone })
  await page.route(/\.css$/, async (r) => {
    const answer = await r.fetch(),
      text = await answer.text()
    await r.fulfill({
      response: answer,
      body: text.replace(
        /(-?\d*\.?\d+)([sl]?)vh\b/g,
        (_, n, kind) => `calc(${(n * (kind === 's' ? shown : gone)) / 100}px)`,
      ),
    })
  })
  await page.addInitScript(
    (h) =>
      Object.defineProperty(Element.prototype, 'clientHeight', {
        get(this: HTMLElement) {
          return this === document.documentElement ? h : this.offsetHeight
        },
      }),
    shown,
  )
  for (const to of ['#/tours?path=wonders&item=giza', '#/about']) {
    await page.setViewportSize({ width: 411, height: gone })
    await page.goto('about:blank')
    await open(page, to)
    await page.waitForLoadState('networkidle')
    await standing(page)
    const first = await corner(page)
    await page.setViewportSize({ width: 411, height: shown })
    await page.waitForTimeout(600)
    await standing(page)
    const last = await corner(page)
    expect(first.top, to).toBeLessThan(gone)
    expect(Math.abs(first.top - last.top), to).toBeLessThan(4)
    expect(Math.abs(first.left - last.left), to).toBeLessThan(4)
  }
})
// The maps from 250 to 699 were once cut into small squares, and then set in
// gold and glass. They looked like a different atlas. They are painted like the
// ages beside them now, in colours of their own.
test('the maps from 250 to 699 are painted like their neighbours', async ({
  page,
}) => {
  const clip = { x: 490, y: 230, width: 300, height: 260 }
  const busy = async (year: number) => {
    await page.goto('/#/at/' + year)
    await expect(page.locator('.numeral').first()).toContainText(String(year))
    await expect(page.locator('.stage')).toHaveClass(/live/)
    const now = await standing(page, clip)
    let sharply = 0
    for (let i = 3; i < now.length; i += 3)
      if ((i / 3) % clip.width) {
        const step = [0, 1, 2].reduce(
          (sum, c) => sum + Math.abs(now[i + c] - now[i + c - 3]),
          0,
        )
        if (step > 36) sharply++
      }
    return sharply / (clip.width * clip.height)
  }
  const beside = Math.max(await busy(117), await busy(800))
  for (const year of [300, 450, 650])
    expect(await busy(year), String(year)).toBeLessThan(beside * 1.15)
})
test('a picture that does not come leaves its room empty', async ({ page }) => {
  await page.route(/\/visual\/.*\.webp$/, (r) => r.abort())
  await open(page, '#/tours?path=wonders&item=giza')
  await expect(page.getByText('The picture did not load.')).toBeVisible()
  await expect(page.locator('.frame img')).toHaveCSS('opacity', '0')
})

test('a page over the planet shows its own paper', async ({ page }) => {
  await page.setViewportSize({ width: 411, height: 777 })
  await open(page, '#/at/-3000')
  await mapped(page)
  for (const to of [
    '#/compare?tab=photos',
    '#/compare?tab=societies',
    '#/tours',
    '#/people',
    '#/pictures',
    '#/play/size',
    '#/profile/never',
  ]) {
    await page.evaluate((to) => void (location.hash = to), to)
    await expect(page.locator('main h1').first()).toBeVisible()
    // Dark words have come out on the dark paper of the last map before.
    await expect
      .poll(async () => {
        const paper = await page.evaluate(
            () => getComputedStyle(document.body).backgroundColor,
          ),
          [r, g, b] = await layer(page, 'main,main *,header', {
            x: 4,
            y: 300,
            width: 1,
            height: 1,
          })
        return paper === `rgb(${r}, ${g}, ${b})`
      }, to)
      .toBe(true)
  }
})

// Nothing to read lies on the planet, also at the end of the page.
const beside: [string, number, number, string][] = [
  ['#/about', 411, 777, '.opening > *'],
  ['#/about', 820, 1180, '.opening > *'],
  ['#/about', 1024, 768, '.opening > *'],
  ['#/about', 740, 360, '.opening > *'],
  ['#/tours?path=wonders&item=giza', 1280, 800, 'article > p'],
  ['#/tours?path=wonders&item=giza', 1000, 620, 'article > p'],
  ['#/tours?path=wonders&item=giza', 740, 360, 'article > p'],
]
for (const [to, width, height, words] of beside)
  test(`the planet leaves the words free on ${to} at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page, to)
    await expect(page.locator('main h1')).toBeVisible()
    await page.waitForLoadState('networkidle')
    const planet = await standing(page),
      none = await layer(page, REST + '.sphere')
    let seen = 0
    for (let i = 0; i < planet.length; i += 3)
      if (far(planet, none, i) > 40) seen++
    expect(seen / (width * height)).toBeGreaterThan(0.02)
    for (const end of [false, true]) {
      if (end && to === '#/about') continue
      await page.evaluate((end) => scrollTo(0, end ? 1e5 : 0), end)
      const lines = await page.locator('main').evaluate((main, words) => {
        const g = document.createRange()
        return [...main.querySelectorAll(words)].flatMap((e) => {
          g.selectNodeContents(e)
          // Without the empty rim above and below the letters.
          return [...g.getClientRects()].map((r) =>
            [
              r.left,
              r.top + r.height * 0.1,
              r.right,
              r.bottom - r.height * 0.1,
            ].map(Math.round),
          )
        })
      }, words)
      expect(lines.length).toBeGreaterThan(0)
      let on = 0
      for (const [l, t, r, b] of lines)
        for (let y = Math.max(0, t); y < Math.min(height, b); y++)
          for (let x = Math.max(0, l); x < Math.min(width, r); x++)
            if (far(planet, none, (y * width + x) * 3) > 40) on++
      expect(on, end ? 'at the end' : 'at the top').toBeLessThan(30)
    }
  })

test('no page is wider than a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const to of [
    '#/at/1200',
    '#/explore',
    '#/time/modern',
    '#/people',
    '#/profile/sumer',
    '#/event/collapse',
    '#/tours?path=wonders&item=giza',
    '#/pictures',
    '#/compare',
    '#/surprise/event/hannibal',
    '#/play/today',
    '#/compare?tab=maps',
    '#/compare?tab=societies',
    '#/numbers',
    '#/play',
    '#/play/order',
    '#/about',
  ]) {
    await page.goto('about:blank')
    await open(page, to)
    await expect(page.locator('main h1').first()).toBeAttached()
    await page.waitForLoadState('networkidle')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      to,
    ).toBeLessThanOrEqual(320)
  }
})

// The big year stands behind the planet, which must leave it readable. The name on
// the front page is clear of the Earth altogether.
const years: [string, number, number][] = [
  ['#/', 1280, 800],
  ['#/', 411, 777],
  ['#/', 740, 360],
  ['#/numbers', 1280, 800],
  ['#/numbers', 411, 777],
  ['#/numbers', 740, 360],
  ['#/numbers/SP.POP.TOTL/IND/1990', 1440, 900],
  ['#/play/year', 1280, 800],
  ['#/play/year', 1024, 768],
]
for (const [to, width, height] of years)
  test(`no year hides behind the planet on ${to} at ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page, to)
    if (to === '#/') await risen(page)
    const word = to === '#/' ? '.banner' : '.numeral',
      year = page.locator(word)
    await expect(year).toBeVisible()
    await page.waitForLoadState('networkidle')
    const { x, y, ...size } = (await year.boundingBox())!,
      left = Math.max(0, x),
      top = Math.max(0, y),
      clip = {
        x: left,
        y: top,
        width: Math.min(width, x + size.width) - left,
        height: Math.min(height, y + size.height) - top,
      },
      still = await standing(page, clip),
      bare = await layer(page, REST + '.sphere', clip),
      none = await layer(page, REST + `.sphere,${word},${word} *`, clip)
    let ink = 0,
      gone = 0
    for (let i = 0; i < bare.length; i += 3)
      if (far(bare, none, i) > 40) {
        ink++
        if (far(bare, still, i) > 60) gone++
      }
    expect(ink).toBeGreaterThan(500)
    expect(gone / ink).toBeLessThan(to === '#/' ? 0.001 : 0.01)
  })
test('the names of the stops on a tour never overlap', async ({ page }) => {
  await open(page, '#/tours?path=wonders&item=marble')
  const stops = page.getByRole('navigation', { name: 'Wonders of the world' }),
    names = () =>
      stops.locator('li span').evaluateAll((all) =>
        all
          .filter((e) => +getComputedStyle(e).opacity > 0.5)
          .map((e) => e.textContent)
          .sort(),
      ),
    other = stops.getByRole('button', { name: 'Angkor Wat' })
  await expect(page.locator('h1')).toHaveText('The Taj Mahal')
  // There is room for the name of this stop. The others say theirs while a
  // pointer or the keyboard is on them.
  await expect.poll(names).toEqual(['The Taj Mahal'])
  await other.hover()
  await expect.poll(names).toEqual(['Angkor Wat', 'The Taj Mahal'])
  await other.click()
  await expect(page.locator('h1')).toHaveText('Angkor Wat')
})
test('a picture opens at its top in a low window', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 })
  await open(page, '#/pictures?work=wm-513206ed7ae1')
  const box = page.getByRole('dialog'),
    img = box.locator('img').first()
  await expect(img).toBeVisible()
  expect(await box.evaluate((e) => e.scrollTop)).toBe(0)
  await expect(img).toBeInViewport({ ratio: 0.6 })
})

// The page's own clock stands still, so every picture is a known moment.
test('one year gives way to the next without a flash', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const real = requestAnimationFrame.bind(window)
    let time = 0,
      waiting: FrameRequestCallback[] = []
    const w = window as unknown as { hold: boolean; go: (ms: number) => void }
    w.hold = false
    window.requestAnimationFrame = (f) =>
      w.hold ? 1e9 + waiting.push(f) : real(f)
    w.go = (ms) => {
      time = (time || performance.now()) + ms
      const now = waiting
      waiting = []
      now.forEach((f) => f(time))
    }
  })
  await open(page, '#/at/1600')
  await mapped(page)
  await page.addStyleTag({
    content: '.world, .top { visibility: hidden !important }',
  })
  const go = (ms: number) =>
      page.evaluate(
        (ms) => (window as unknown as { go: (ms: number) => void }).go(ms),
        ms,
      ),
    light = async () => {
      const { width, height } = page.viewportSize()!,
        side = Math.min(width, height) * 0.4,
        { channels } = await sharp(
          await page.screenshot({
            clip: {
              x: (width - side) / 2,
              y: (height - side) / 2,
              width: side,
              height: side,
            },
          }),
        ).stats()
      return channels.slice(0, 3).reduce((n, c) => n + c.mean, 0) / 3
    }
  // The globe has come to rest.
  let before = -1
  await expect
    .poll(
      async () => {
        const now = await light(),
          still = now === before
        before = now
        return still
      },
      { intervals: [500], timeout: 30_000 },
    )
    .toBe(true)
  await page.evaluate(() => {
    ;(window as unknown as { hold: boolean }).hold = true
  })
  const seen = [await light()]
  await page.evaluate(() => {
    location.hash = '#/at/1750'
  })
  // Until the new map has come, the old one stands still.
  await expect(page.locator('.numeral.corner')).toContainText('1750')
  await page.waitForTimeout(1500)
  for (let i = 0; i < 9; i++) {
    await go(80)
    seen.push(await light())
  }
  for (let i = 0; i < 20; i++) await go(100)
  const last = await light()
  expect(Math.abs(last - seen[0]), 'two different maps').toBeGreaterThan(0.5)
  for (const n of seen) {
    expect(n).toBeGreaterThan(Math.min(seen[0], last) - 0.6)
    expect(n).toBeLessThan(Math.max(seen[0], last) + 0.6)
  }
})
// On a phone the last thing touched counts as hovered and would stay lit.
test('nothing stays lit after a tap', async ({ page }) => {
  await open(page, '#/play')
  const loose = await page.evaluate(
    async (files) => {
      const out: string[] = []
      let found = 0
      for (const file of files) {
        const sheet = new CSSStyleSheet()
        sheet.replaceSync(await (await fetch('/assets/' + file)).text())
        const walk = (rules: CSSRuleList, safe: boolean) => {
          for (const r of rules) {
            if (r instanceof CSSStyleRule && r.selectorText.includes(':hover'))
              if (safe) found++
              else out.push(r.selectorText)
            if (r instanceof CSSGroupingRule)
              walk(
                r.cssRules,
                safe ||
                  (r instanceof CSSMediaRule &&
                    r.conditionText.includes('hover: hover')),
              )
          }
        }
        walk(sheet.cssRules, false)
      }
      return { out, found }
    },
    readdirSync('dist/assets').filter((f) => f.endsWith('.css')),
  )
  expect(loose.out).toEqual([])
  expect(loose.found).toBeGreaterThan(50)
})

// The tests draw without a graphics card, so they are the slowest phone there is.
// The globe may give up some sharpness while it moves, but not blink with it.
test('a slow phone keeps a steady picture of the globe', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const context = await browser.newContext({
      viewport: { width: 412, height: 839 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'no-preference',
    }),
    page = await context.newPage()
  await page.addInitScript(() => {
    const own = Object.getOwnPropertyDescriptor(
        HTMLCanvasElement.prototype,
        'width',
      )!,
      seen: number[] = []
    Object.assign(window, { seen })
    Object.defineProperty(HTMLCanvasElement.prototype, 'width', {
      get: own.get,
      set(n: number) {
        if (this.className === 'sphere' && n > 9) seen.push(n)
        own.set!.call(this, n)
      },
    })
  })
  const seen = () =>
      page.evaluate(() => (window as unknown as { seen: number[] }).seen),
    steady = async (most: number) => {
      const all = await seen()
      expect(Math.min(...all)).toBeGreaterThanOrEqual(412)
      expect(all.length, all.join()).toBeLessThanOrEqual(most)
    }
  await page.goto('/#/')
  await expect(page.locator('.horizon.here')).toBeAttached({ timeout: 30_000 })
  await page.waitForTimeout(5000)
  await steady(6)
  // A finger that keeps moving is not at rest between two pictures.
  await page.goto('/#/at/1500')
  await mapped(page)
  await page.waitForTimeout(2500)
  await page.evaluate(() => {
    ;(window as unknown as { seen: number[] }).seen.length = 0
  })
  const finger = await context.newCDPSession(page),
    touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
      finger.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x === undefined ? [] : [{ x, y: 330 }],
      })
  await touch('touchStart', 200)
  const from = Date.now()
  while (Date.now() - from < 4000) {
    await touch('touchMove', 200 + 110 * Math.sin((Date.now() - from) / 350))
    await page.waitForTimeout(25)
  }
  await touch('touchEnd')
  await page.waitForTimeout(2500)
  if ((await seen()).length) await steady(4)
  // At rest it is as sharp as the screen.
  expect(
    await page
      .locator('canvas.sphere')
      .evaluate((c) => (c as HTMLCanvasElement).width),
  ).toBe(824)
  await context.close()
})
