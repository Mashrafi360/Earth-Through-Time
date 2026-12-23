import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { scattered } from '../src/explore/shapes.ts'
import { dayOf, five, type Stock } from '../src/play/daily.ts'
import { open } from './open.ts'

const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
type Dates = Record<string, string[]>
const finds = read('src/world/finds.json') as {
    things: Record<string, [string, string]>
    dates: Dates
  },
  years = Object.keys(finds.dates)
    .map(Number)
    .sort((a, b) => a - b)
const stock: Stock = {
  events: read('src/time/moments.json'),
  things: Object.entries(finds.things).map(([id, [name, date]]) => ({
    id,
    name,
    date,
    year: years.find((y) => finds.dates[y].includes(id))!,
  })),
  lands: read('src/library/profiles.json')
    .filter(
      (p: { id: string; maps: unknown[] }) => p.maps.length && !scattered(p.id),
    )
    .map((p: { id: string; start: { year: number } }) => ({
      ...p,
      year: p.start.year,
    })),
}
const START = dayOf(new Date(2026, 0, 1)),
  days = Array.from({ length: 3 * 365 }, (_, i) => START + i),
  event = (id: string) => stock.events.find((e) => e.id === id)!

test('Every day deals five fair questions', () => {
  const faults: string[] = [],
    need = (ok: boolean, text: string) => ok || faults.push(text),
    thing = (id: string) => stock.things.find((t) => t.id === id)!,
    land = (id: string) => stock.lands.find((l) => l.id === id)!,
    unlike = (list: unknown[]) => new Set(list).size === list.length
  for (const day of days) {
    const round = five(day, stock)
    need(
      round
        .map((q) => q.kind)
        .sort()
        .join() === 'first,made,when,where,whose',
      `day ${day} has other kinds`,
    )
    need(unlike(round.map((q) => q.id)), `day ${day} asks one thing twice`)
    for (const q of round) {
      const name = `day ${day}, ${q.kind} ${q.id}: `
      need(q.options.length === (q.kind === 'first' ? 3 : 4), name + 'too few')
      need(unlike(q.options), name + 'one answer twice')
      need(q.options[q.right] === q.id, name + 'the wrong one is right')
      if (q.kind === 'first' || q.kind === 'when') {
        const own = event(q.id).year,
          rest = q.options
            .filter((id) => id !== q.id)
            .map((id) => event(id).year)
        need(
          rest.every((y) => Math.abs(y - own) >= 25),
          name + 'years too close to tell apart',
        )
        if (q.kind === 'first')
          need(
            rest.every((y) => y > own),
            name + 'something else came first',
          )
      }
      if (q.kind === 'where')
        need(unlike(q.options.map((id) => event(id).place)), name + 'one place')
      if (q.kind === 'made')
        need(unlike(q.options.map((id) => thing(id).date)), name + 'one date')
      if (q.kind === 'whose')
        need(
          unlike(q.options.map((id) => land(id).region)),
          name + 'one region',
        )
    }
  }
  expect(faults).toEqual([])
})
test('A day deals the same five to everybody, and the next day other ones', () => {
  const now = days[40],
    round = five(now, stock)
  expect(five(now, stock)).toEqual(round)
  for (const q of five(now + 1, stock))
    expect(round.find((o) => o.kind === q.kind)!.id).not.toBe(q.id)
  // The right answer has no favourite place.
  const places = [0, 0, 0, 0]
  for (const day of days)
    for (const q of five(day, stock))
      if (q.kind === 'where' || q.kind === 'whose') places[q.right]++
  for (const n of places) expect(n).toBeGreaterThan(days.length * 0.4)
})
test('a round is played once a day and counts the days in a row', async ({
  page,
}) => {
  const noon = new Date(2027, 2, 1, 12),
    play = async (date: Date, right: number) => {
      const round = five(dayOf(date), stock)
      for (const [i, q] of round.entries()) {
        await expect(page.locator('main')).toContainText(i + 1 + ' of 5')
        const pick = i < right ? q.right : (q.right + 1) % q.options.length
        await page.locator('.answers button').nth(pick).click()
        await expect(page.getByRole('status')).toContainText(
          i < right ? 'Right.' : 'Not this time.',
        )
        await page
          .getByRole('button', {
            name: i < 4 ? 'Next question' : 'See your result',
          })
          .click()
      }
    }
  await page.clock.setFixedTime(noon)
  await open(page, '#/play')
  await page.getByRole('link', { name: /Today’s five/ }).click()
  await play(noon, 3)
  await expect(page.locator('h1')).toContainText('of 5 right')
  await expect(page.locator('.total')).toHaveText('3')
  await expect(page.locator('.answers-given a')).toHaveCount(5)
  // The result stands until tomorrow.
  await page.reload()
  await expect(page.locator('.total')).toHaveText('3')
  await page.goto('/#/play')
  await expect(page.locator('main')).toContainText('Done for today')
  const next = new Date(2027, 2, 2, 12)
  await page.clock.setFixedTime(next)
  await page.goto('about:blank')
  await open(page, '#/play/today')
  await play(next, 5)
  await expect(page.locator('.total')).toHaveText('5')
  await expect(page.locator('main')).toContainText('2 days in a row')
})
