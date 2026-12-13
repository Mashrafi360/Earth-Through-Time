import { test, expect } from '@playwright/test'
import { resolve } from '../src/dates.ts'
import { profiles } from '../src/library/records.ts'
import { libraryMatches } from '../src/library/search.ts'
import { AxeBuilder } from '@axe-core/playwright'
test('Roman reconstruction remains separate from the Republic and gaps', async ({
  page: p,
}) => {
  expect(resolve(-59)).toBeUndefined()
  expect(resolve(118)).toBeUndefined()
  expect(profiles.find((x) => x.id === 'rome')?.maps.map(([y]) => y)).toEqual([
    1, 117, 200, 300,
  ])
  expect(
    libraryMatches('Roman Republic').find((x) => x.target)?.target?.[0],
  ).toBe(-60)
  await p.goto('/')
  for (const y of [-60, 117, 200]) {
    await p.getByLabel('Show ' + y, { exact: true }).click()
    await expect(p.locator('.reference')).toContainText('AWMC')
    await expect(p.locator('.territories')).toContainText(
      y === -60 ? 'Roman Republic' : 'Roman Empire',
    )
  }
  await p.locator('.territories button:not(.skip)').first().click()
  await p.getByText('View full profile').click()
  await expect(p.locator('.spread h1')).toHaveText('Roman Empire')
})
test('Roman comparison, period labels, and playback', async ({ page: p }) => {
  await p.goto('/#/compare?tab=maps&x=117&y=200&c=17,39,4')
  await expect(p.locator('.cpStamp').first()).toContainText('117 CE')
  await expect(p.locator('.cpStamp').last()).toContainText('200 CE')
  await p.goto('/#/compare?tab=empires&a=rome')
  await p.getByTitle('Play empire').click()
  await expect(p.locator('.cpStamp')).toContainText('200 CE', {
    timeout: 10000,
  })
})
test('Medieval market examples and Roman infrastructure have explicit periods', async ({
  page: p,
}) => {
  await p.goto('/')
  for (const [family, id, y, label] of [
    ['Trade', 'markets', 1200, 'Period examples'],
    ['Infrastructure', 'ancientRoads', 117, 'Roman period'],
    ['Infrastructure', 'waterways', 200, 'Roman period'],
  ] as const) {
    await p.getByTitle('Map layers').click()
    await p.locator('.themes').getByText(family, { exact: true }).click()
    await p.getByLabel('Layer metric').selectOption(id)
    await p.getByLabel('Show ' + y, { exact: true }).click()
    await expect(p.locator('.mapKey')).toContainText(label)
    await p.getByTitle('Browse layer features').click()
    await expect(p.locator('.featureRow').first()).toBeVisible()
    await p.getByTitle('Close layer information').click()
  }
})
test('long series preserve economic basis and geographical estimates', async ({
  page: p,
}) => {
  for (const [id, term] of [
    ['MPD.PC', 'Maddison'],
    ['HIST.POP', 'HYDE'],
  ]) {
    await p.goto('/#/study/' + id + '/IND/1820')
    await expect(p.locator('.plot').first()).toBeVisible()
    await expect(p.locator('.reader').first()).toContainText(term)
  }
})
test('touch layouts, new art, discovery and credit links', async ({
  page: p,
}) => {
  test.setTimeout(90000)
  for (const w of [390, 820, 1440]) {
    await p.setViewportSize({ width: w, height: 900 })
    for (const [url, marker] of [
      ['profile/zim', '.piece.profile img'],
      ['discover?path=stonework', '.dsFrame img'],
      ['compare?tab=photos&pair=columbia-glacier', '.cpPhoto img'],
    ]) {
      await p.goto('/#/' + url)
      await p
        .locator(marker)
        .first()
        .evaluate((el: HTMLImageElement) => el.decode())
      expect(
        await p
          .locator(marker)
          .first()
          .evaluate((el) => el.getBoundingClientRect().right <= innerWidth + 1),
      ).toBe(true)
      if (w === 390) {
        const scan = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa'])
          .analyze()
        expect(scan.violations.map((x) => x.id)).toEqual([])
      }
    }
  }
})
test('Rome connects its place record to separately dated political estimates', async ({
  page,
}) => {
  await page.goto('/#/compare?tab=places&place=rome')
  await page.getByText(/Compare Roman frontiers here/).click()
  await expect(page.locator('.cpStamp').first()).toContainText('117 CE')
  await expect(page.locator('.cpStamp').last()).toContainText('200 CE')
  await page.goBack()
  await expect(page.locator('.cpHistory')).toContainText('Rome')
})
