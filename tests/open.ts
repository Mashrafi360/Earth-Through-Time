import { expect, type Page } from '@playwright/test'

export const scenes = [
  ['Map', '#/at/1200', /^1200 CE/],
  ['Event', '#/at/1500?event=columbus&tour=big', /^1500 CE/],
  ['Timeline', '#/ages', /^Timeline/],
  ['Story', '#/profile/mali', /^Mali Empire/],
  ['Stories', '#/discover', /^Stories/],
  ['Journey', '#/discover?path=records', /^A ruler in stone/],
  ['Gallery', '#/archive', /^Gallery/],
  ['Two dates', '#/compare?tab=maps', /^Two dates/],
  ['Then and now', '#/compare?tab=photos', /then and now/],
  ['Two societies', '#/compare?tab=societies', /^Mali Empire and Khmer Empire/],
  ['One city', '#/compare?tab=places', /^Byzantium/],
  ['Data', '#/study', /^Life expectancy/],
  ['Sources', '#/about', /^Sources and methods/],
] as const

// Collect anything that breaks while a page is open.
export function watch(page: Page) {
  const bad: string[] = []
  page.on('pageerror', (e) => bad.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') bad.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) bad.push(r.status() + ' ' + r.url())
  })
  return bad
}
export async function open(page: Page, hash = '') {
  await page.goto('/' + hash)
  await expect(page.locator('#main')).toBeAttached()
}
// The map for a date has arrived and can be picked from.
export async function mapped(page: Page) {
  await expect(page.locator('.survey button').first()).toHaveText(
    /on this map$/,
  )
}
