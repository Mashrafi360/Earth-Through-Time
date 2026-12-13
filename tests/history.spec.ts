import { test, expect } from '@playwright/test'
import { resolve, parseYear, ordinal } from '../src/dates.ts'
test('civil years, missing dates and ties', () => {
  expect(parseYear('1 bce')).toBe(-1)
  expect(ordinal(1) - ordinal(-1)).toBe(1)
  for (const y of ['0', '0 CE', '10001 BCE', '1.5', '21234'])
    expect(parseYear(y)).toBeUndefined()
  expect(resolve(-10)).toBeUndefined()
  expect(resolve(1907)).toBe(1900)
  expect(resolve(1913)).toBe(1914)
})
test('changing boundaries and territory selection', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Show 1914').click()
  await expect(page.locator('aside')).toContainText('Austria-Hungary')
  await expect(page.locator('canvas')).toBeVisible()

  const v = await page.locator('.sheet').boundingBox()
  await page.mouse.click(
    v!.x + (v!.width * 200) / 360,
    v!.y + (v!.height * 43) / 180,
  )
  await expect(page.locator('h1')).toHaveText('Austria-Hungary')
  await page.getByTitle('Next snapshot').click()
  await expect(page.locator('aside')).toContainText('Czechoslovakia')
  await expect(page.locator('aside')).not.toContainText('Austria-Hungary')
  await expect(page.locator('.notice')).toContainText('selection cleared')
  await page.getByTitle('Previous snapshot').click()
  await expect(page.locator('aside')).toContainText('Austria-Hungary')
})
import { AxeBuilder } from '@axe-core/playwright'
import { years, entry, validate, type Snapshot } from '../src/data/political.ts'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
test('validation rejects malformed dates, rings, references, duplicates, coverage and incomplete metadata', () => {
  const s = JSON.parse(
    gunzipSync(readFileSync('public/history/' + entry(1914).file)).toString(),
  ) as Snapshot
  validate(s, 1914)
  for (const change of [
    (v: Snapshot) => (v.rows[0].polygons[0][0][0][0] = 199),
    (v: Snapshot) => (v.rows[1].fid = v.rows[0].fid),
    (v: Snapshot) => (v.rows[0].polygons = []),
    (v: Snapshot) => (v.source = 'unknown'),
    (v: Snapshot) => (v.rows[0].owner = 'missing'),
    (v: Snapshot) => (v.rows[0].b_def = 3),
    (v: Snapshot) => (v.rows[0].start = '1950-01-01'),
    (v: Snapshot) => (v.license = ''),
    (v: Snapshot) => v.rows.pop(),
  ]) {
    const copy = structuredClone(s)
    change(copy)
    expect(() => validate(copy, 1914)).toThrow()
  }
})
test('invalid, BCE, eras and nearest year are explicit', async ({ page }) => {
  await page.goto('/')
  const open = page.getByTitle('Jump to year'),
    input = page.getByLabel('Year', { exact: true })
  await open.click()
  await input.fill('0')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('no year zero')
  await input.fill('3001')
  await page.getByLabel('BCE or CE').selectOption('BCE')
  await input.press('Enter')
  await expect(page.locator('.notice')).toContainText('3001 BCE')
  await expect(page.locator('canvas')).toHaveCount(0)
  await open.click()
  await page.getByLabel('Browse by era').selectOption({ label: '20th century' })
  await expect(page.getByText('1914 CE', { exact: true })).toBeVisible()
  await input.fill('1913')
  await page.getByLabel('BCE or CE').selectOption('CE')
  await input.press('Enter')
  await expect(page.locator('.notice')).toContainText(
    '1913 CE · Showing 1 Jan 1914',
  )
  await page.locator('.reference').click()
  await expect(page.locator('dialog')).toContainText('CC BY-NC-SA')
  await expect(page.locator('dialog')).toContainText('Partial global coverage')
})
test('historical alias, location, missing coverage and sources', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByTitle('Search places').click()
  await page.locator('dialog input').fill('USSR')
  await expect(page.getByLabel('Soviet Union 1914')).toHaveCount(0)
  await page.getByLabel('Soviet Union 1990').press('Enter')
  await expect(page.locator('h1')).toHaveText('Soviet Union')
  await expect(page.locator('aside')).toContainText('GW 365')
  await page.getByTitle('Reset world view').click()
  await expect(page.locator('aside')).toContainText('No record')
  const v = await page.locator('.sheet').boundingBox()
  await page.mouse.click(v!.x + (v!.width * 153) / 360, v!.y + v!.height * 0.51)
  await expect(page.getByText(/No mapped record/)).toBeVisible()
})
test('on-demand map loads, rapid navigation and cache', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.url().endsWith('.bin')) requests.push(r.url())
  })
  await page.goto('/')
  expect(requests).toHaveLength(0)
  for (const n of [1914, 1925, 1914]) {
    await page.getByLabel('Show ' + n).click()
    await expect(page.locator('.reference')).toContainText('1 Jan ' + n)
  }
  expect(requests).toHaveLength(2)
  for (const n of [1886, 1990, 2019]) await page.getByLabel('Show ' + n).click()
  await expect(page.locator('.reference')).toContainText('1 Jan 2019')
})
test('play, pause, manual stop, speed and automatic finish', async ({
  page,
}) => {
  await page.goto('/')
  const play = page.getByTitle('Play snapshots')
  await play.click()
  await expect(page.locator('.reference')).toContainText('1886')
  await page.getByTitle('Pause').click()
  await expect(play).toBeVisible()
  await play.click()
  await page.getByLabel('Show 2010').click()
  await expect(play).toBeVisible()
  await page.getByLabel('Playback speed').selectOption('4')
  await play.click()
  await expect(page.locator('.reference')).toContainText('2019')
  await expect(play).toBeVisible()
})
test('failed playback stops, hides stale geography and retries only requested map', async ({
  page,
}) => {
  await page.route('**/gw-1900-*.bin', (r) => r.abort(), { times: 1 })
  await page.goto('/')
  await page.getByLabel('Playback speed').selectOption('4')
  await page.getByTitle('Play snapshots').click()
  await expect(page.getByText(/1900 CE failed/)).toBeVisible({ timeout: 10000 })
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.getByTitle('Play snapshots')).toBeVisible()
  await page.getByText(/1900 CE failed/).click()
  await expect(page.locator('.reference')).toContainText('1900')
})
test('mobile fit, touch, sheet and historical axe', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto('/')
  const sheet = page.locator('.sheet')
  await page.getByTitle('Reset world view').tap()
  const initial = await sheet.boundingBox()
  expect(initial!.width).toBeCloseTo(390)
  expect(initial!.height).toBeCloseTo(390 / 1.7, 0)
  await page.getByTitle('Zoom in').tap()
  expect((await sheet.boundingBox())!.width).toBeGreaterThan(390)
  await page.getByTitle('Reset world view').tap()
  await expect
    .poll(async () => (await sheet.boundingBox())!.width)
    .toBeCloseTo(390)
  await page.getByLabel('Show 1914').tap()
  await expect(page.locator('.reference')).toContainText('1914')
  await page.locator('.mobileIndex').tap()
  await page.locator('.territories').getByText('Austria-Hungary').tap()
  await expect(page.locator('h1')).toHaveText('Austria-Hungary')
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(violations.map((x) => [x.id, x.nodes.map((n) => n.target)])).toEqual(
    [],
  )
})
test('all dates render with matching data and nonempty pixels', async ({
  page,
}) => {
  test.setTimeout(60000)
  await page.goto('/')
  for (const y of years) {
    await page.getByLabel('Show ' + y).click()
    await expect(page.locator('.reference')).toContainText('1 Jan ' + y)
    await expect(page.locator('.territories button:not(.skip)')).toHaveCount(
      entry(y).count,
    )
    expect(
      await page.locator('canvas').evaluate((c) => {
        if (!(c instanceof HTMLCanvasElement)) return false
        const ctx = c.getContext('2d')!
        return ctx
          .getImageData(0, 0, c.width, c.height)
          .data.some((x: number) => x > 0)
      }),
    ).toBe(true)
  }
})
test('Lesotho enclave and both sides of the antimeridian match the source polygons', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByLabel('Show 2019').click()
  await expect(page.locator('canvas')).toBeVisible()
  const view = page.locator('.viewport')
  for (const [lon, lat, name] of [
    [28.2, -29.6, 'Lesotho'],
    [-175, 66, 'Russia'],
    [175, 66, 'Russia'],
  ] as const) {
    if (Math.abs(lon) > 150) {
      for (let i = 0; i < 5; i++)
        await view.press(lon > 0 ? 'ArrowRight' : 'ArrowLeft')
    }
    const map = (await page.locator('.sheet').boundingBox())!
    await page.mouse.click(
      map.x + (map.width * (180 + lon)) / 360,
      map.y + (map.height * (90 - lat)) / 180,
    )
    await expect(page.locator('h1')).toHaveText(name)
    await page.getByTitle('Reset world view').click()
  }
})
test('mobile zoom to fill, two-pointer zoom, reset and keyboard timeline shortcut', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const viewport = page.locator('.viewport')
  const sheet = page.locator('.sheet')
  await page.getByTitle('Reset world view').click()
  await page.getByRole('button', { name: 'Zoom to fill' }).click()
  await expect
    .poll(async () => (await sheet.boundingBox())!.height)
    .toBeCloseTo((await viewport.boundingBox())!.height, 0)
  await page.getByTitle('Reset world view').click()
  const touch = await page.context().newCDPSession(page)
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  const fingers = (gap: number) => [
    { x: 195 - gap, y: 390, id: 1 },
    { x: 195 + gap, y: 390, id: 2 },
  ]
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: fingers(45),
  })
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: fingers(90),
  })
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect
    .poll(async () => (await sheet.boundingBox())!.width)
    .toBeGreaterThan(390)
  await page.getByLabel('Show 1886').press('Enter')
  await page.locator('.mobileIndex').click()
  await page.locator('.skip').press('Enter')
  await expect(page.getByTitle('Jump to year')).toBeFocused()
})
