import { expect, type Page } from '@playwright/test'

export const scenes = [
  ['Opening', '', /^Earth Through Time$/],
  ['Map', '#/at/1200', /^1200\sCE/],
  ['Event', '#/at/1500?event=columbus&tour=big', /^Columbus reaches/],
  ['Library', '#/explore', /^Times/],
  ['Time', '#/time/medieval', /^Medieval world/],
  ['Civilizations', '#/people', /^Civilizations/],
  ['Story', '#/profile/mali', /^Mali Empire/],
  ['An event in full', '#/event/plague', /^The Black Death/],
  ['Tours', '#/tours', /^Tours/],
  ['Picture tour', '#/tours?path=records', /^A ruler in stone/],
  ['Pictures', '#/pictures', /^Pictures/],
  ['Compare', '#/compare', /^Compare/],
  ['Two dates', '#/compare?tab=maps', /^Two dates/],
  ['Then and now', '#/compare?tab=photos', /then and now/],
  ['Two societies', '#/compare?tab=societies', /^Mali Empire and Khmer Empire/],
  ['One city', '#/compare?tab=places', /^Byzantium/],
  ['Numbers', '#/numbers', /^Life expectancy/],
  ['Play', '#/play', /^Play/],
  ['Today’s five', '#/play/today', /./],
  ['Where was it', '#/play/where', /^Where was it/],
  ['What year is it', '#/play/year', /^What year is it/],
  ['Which came first', '#/play/order', /^Which came first/],
  ['Which was bigger', '#/play/size', /^Which was bigger/],
  ['Everyone alive', '#/compare?tab=alive', /^Everyone alive/],
  ['One scale for all', '#/compare?tab=scale', /^One scale for all/],
  [
    'A surprising event',
    '#/surprise/event/hannibal',
    /^Hannibal takes elephants/,
  ],
  ['A surprising object', '#/surprise/thing/met-544227', /^Blue hippo/],
  ['A surprising people', '#/surprise/people/rapa', /^Rapa Nui/],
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
  await expect(page.locator('main [role=status]').first()).toHaveText(
    /, \d+ mapped areas$/,
  )
}
// The Earth of the front page has come to its place and its slices are painted.
export async function risen(page: Page) {
  await expect(page.locator('.horizon.here')).toBeAttached()
  await expect
    .poll(() => page.locator('.years li.there').count())
    .toBeGreaterThan(2)
}
// Everything about the map waits behind one button.
export async function tools(page: Page, name: string | RegExp) {
  await page.getByRole('button', { name: 'Map tools' }).click()
  const group = page.getByRole('group', { name: 'Map tools' })
  await group
    .getByRole('button', { name })
    .or(group.getByRole('link', { name }))
    .click()
}
