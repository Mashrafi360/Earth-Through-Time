import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { draw, stops } from '../src/discover/routes.ts'
test('draw exhausts every filtered choice before repeating', () => {
  const pool = stops.slice(0, 4),
    seen = new Set<string>()
  expect(new Set(pool.map(() => draw(pool, seen, () => 0))).size).toBe(4)
  expect(draw(pool, seen, () => 0.999)).not.toBe(pool[3])
  expect(draw([], seen)).toBeUndefined()
})
test('filtered surprises, session memory and empty choices', async ({
  page: p,
}) => {
  await p.goto('/')
  await p.getByRole('link', { name: 'Stories', exact: true }).press('Enter')
  await p.getByLabel('Region', { exact: true }).selectOption('Africa')
  await p.getByLabel('Era', { exact: true }).selectOption('Ancient')
  await p.getByLabel('Subject', { exact: true }).selectOption('Food & farming')
  await expect(p.locator('.dsPlate')).toHaveCount(2)
  const surprise = p.getByRole('button', { name: 'Surprise me' })
  await surprise.click()
  await expect(p.locator('.dsFrame img')).toBeVisible()
  const first = p.url()
  await p.reload()
  await surprise.click()
  await expect(p).not.toHaveURL(first)
  await p.getByText('Browse discoveries').click()
  await p.getByLabel('Subject', { exact: true }).selectOption('Travel')
  await expect(surprise).toBeDisabled()
})
test('journey geography, skip, history, links and exact national context', async ({
  page: p,
}) => {
  await p.goto('/#/discover?path=land')
  await expect(p.locator('.tripMap .cpPin')).toBeVisible()
  await p.getByText('Next stop').click()
  await expect(p.locator('.dsScale')).toContainText('143 m')
  await p.locator('.dsRail a').last().click()
  await expect(p.locator('.dsNumber')).toContainText('Bangladesh, 2022')
  await p.reload()
  await expect(p.locator('.dsScale')).toContainText('6.15 km')
  await p.getByText('Image credit & sources').click()
  await expect(p.locator('.ds details a').last()).toHaveAttribute(
    'href',
    /Padma_Bridge/,
  )
  await p.goBack()
  await expect(p.locator('.dsScale')).toContainText('143 m')
  await p.getByText('Previous', { exact: false }).first().click()
  await expect(p.locator('.dsScale')).toContainText('2,430')
  await p.keyboard.press('Escape')
  await expect(p.locator('.ds')).toHaveCount(0)
})
test('connections and projects, layer transfer, context and gaps', async ({
  page: p,
}) => {
  await p.goto('/#/discover?entity=egypt')
  await expect(p.locator('.dsPlate').first()).toHaveAttribute(
    'href',
    /giza|garden|flint/,
  )
  await p.getByText('Connections', { exact: true }).click()
  await expect(p.locator('.dsPlate')).toHaveCount(16)
  await p
    .locator('.dsPlate')
    .filter({ hasText: 'From walls to worship' })
    .click()
  await p.locator('.dsRelation a').last().click()
  await expect(p.locator('.dsScale')).toContainText('arches')
  await p.getByText('Megaprojects', { exact: true }).click()
  await expect(p.locator('.dsPlate')).toHaveCount(32)
  await p.getByText('Explore the crossing').click()
  await p.getByText('Modern rail layer').click()
  await expect(p.locator('.mapKey')).toBeVisible()
  await p.goto('/#/discover?item=rain')
  await expect(p.locator('.dsSpread')).toContainText('no precise point')
  await p.goto('/#/discover?path=land&item=rain')
  await expect(p.locator('.ds h1')).toContainText('unavailable')
})
for (const width of [360, 820, 1440])
  test('discover layout and accessibility ' + width, async ({ page: p }) => {
    test.setTimeout(90000)
    await p.setViewportSize({ width, height: 850 })
    for (const q of [
      '',
      'path=capital',
      'item=padma',
      'tab=Journeys',
      'tab=Megaprojects',
    ]) {
      await p.goto('/#/discover?' + q)
      await p.waitForFunction(
        (q) =>
          location.hash.endsWith(q) && !!document.querySelector('.dsPage img'),
        q,
      )
      await p.waitForTimeout(250)
      expect(
        await p
          .locator('.ds')
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0)
      if (width === 820 || !q) {
        const r = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
        expect(
          r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        ).toEqual([])
      }
    }
  })
