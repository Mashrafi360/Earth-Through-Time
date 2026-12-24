import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { format, inEra, told } from '../src/dates.ts'
import { open, risen } from './open.ts'

// Every year after 1 BCE carries CE, on every page and in every sentence.
// A hard space keeps the era on the line of its year.
const plain = (text: string) => text.replaceAll('\u00a0', ' ')
test('dates gain their era and nothing else', () => {
  expect(plain(format(-44))).toBe('44 BCE')
  expect(plain(format(1453))).toBe('1453 CE')
  for (const [from, to] of [
    ['c. 1570–75', 'c. 1570–75 CE'],
    ['8th century', '8th century CE'],
    ['206 BCE–220 CE', '206 BCE–220 CE'],
    ['After 12 BCE', 'After 12 BCE'],
    ['1983 model', 'Model of 1983 CE'],
    [
      '18th century BCE, photographed 2011',
      '18th century BCE, photographed 2011 CE',
    ],
    [
      '1800s, before 1871; pin added later',
      '1800s, before 1871 CE; pin added later',
    ],
    ['Photograph undated', 'Photograph undated'],
  ])
    expect(plain(inEra(from))).toBe(to)
  for (const [from, to] of [
    [
      'It broke away between 1810 and 1825.',
      'It broke away between 1810 and 1825 CE.',
    ],
    [
      'From the 1500s to the 1860s, ships',
      'From the 1500s to the 1860s CE, ships',
    ],
    ['fell from 389 to 299 in 1947', 'fell from 389 to 299 in 1947 CE'],
    [
      'Shang dynasty (c. 1600–c. 1046 BCE)',
      'Shang dynasty (c. 1600–c. 1046 BCE)',
    ],
    ['Song dynasty (960-1279)', 'Song dynasty (960-1279 CE)'],
    ['about 1,500 km and 1500 years', 'about 1,500 km and 1500 years'],
  ])
    expect(plain(told(from))).toBe(to)
})
const pages = [
  '',
  '#/at/1500?event=columbus',
  '#/at/1969?show=events',
  '#/explore',
  '#/time/medieval',
  '#/people',
  '#/profile/ottoman',
  '#/profile/usa',
  '#/profile/sasanian',
  '#/event/copernicus',
  '#/event/ukraine',
  '#/tours?item=opera',
  '#/pictures',
  '#/compare?tab=maps',
  '#/compare?tab=photos',
  '#/compare?tab=alive',
  '#/numbers/SP.POP.TOTL',
  '#/surprise/thing/met-544227',
  '#/surprise/event/hannibal',
]
test('the name of the Prophet carries its honorific everywhere', () => {
  const files = [
      'src/time/moments.json',
      'src/time/moment-text.json',
      'src/time/headlines.json',
      'src/time/tours.json',
      ...['public/read', 'public/library'].flatMap((d) =>
        readdirSync(d).map((f) => `${d}/${f}`),
      ),
    ].filter((f) => f.endsWith('.json')),
    // Others are known by a second name, or by a title before it.
    others =
      /(?:Askia |Shah )(?:M[uo]hamm[ae]d)|M[uo]hamm[ae]d (?:Ali|Yunus|bin|Reza|Mosaddegh|Siya)/g,
    bare = files.flatMap((f) =>
      [
        ...readFileSync(f, 'utf8')
          .replace(/"https?:[^"]*"/g, '')
          .replace(others, '')
          .matchAll(/.{0,30}M[uo]hamm[ae]d(?!\u00a0\(Pbuh\)).{0,20}/g),
      ].map((m) => f + ': ' + m[0]),
    )
  expect(bare).toEqual([])
})
for (const part of [0, 1])
  test(
    'no year stands without its era, part ' + (part + 1),
    async ({ page }) => {
      for (const hash of pages.filter((_, i) => i % 2 === part)) {
        await open(page, hash)
        await expect(page.locator('h1').first()).toBeAttached()
        if (!hash) await risen(page)
        else await page.waitForTimeout(1200)
        const bare = await page.evaluate(() => {
          // Titles of sources, and the day a text was reviewed, stay as they are.
          document
            .querySelectorAll('a[href^="http"], .sources, script, style')
            .forEach((e) => e.remove())
          const years =
            /(^|[^\w,.–\-/])((?:1\d{3}|20[0-2]\d)s?(?:[–-]\d{1,4}s?)?)(?![\w–-]|[,.]\d|\s*B?CE| – (?:c\.\s)?\d{3,4}| (?:to|and|or) (?:the )?\d{3,4}|,? (?:printed|photographed|opened|before) )/g
          return document.body.innerText
            .split('\n')
            .flatMap((line) =>
              [...line.matchAll(years)].map(
                (m) => m[2] + ' in: ' + line.slice(0, 90),
              ),
            )
        })
        expect.soft(bare, hash || 'front page').toEqual([])
      }
    },
  )
for (const [width, height] of [
  [360, 740],
  [1280, 720],
])
  test(`large dates and long names fit then and now at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    // One pair with full days, and the widest years beside the longest word.
    for (const [pair, year] of [
      ['larsen-b', /^31 January2002CE$/],
      ['mesopotamia-marshes', /^2000CE$/],
    ] as const) {
      await open(page, '#/compare?tab=photos&pair=' + pair)
      await expect(page.locator('.ends b').first()).toHaveText(year)
      const fits = await page.evaluate(() => {
        const h1 = document.querySelector<HTMLElement>('.then h1')!,
          [a, b] = [...document.querySelectorAll('.ends b')].map((e) =>
            e.getBoundingClientRect(),
          )
        h1.style.overflowWrap = 'normal'
        return {
          name: h1.scrollWidth <= h1.clientWidth + 1,
          years: a.right < b.left && Math.abs(a.bottom - b.bottom) < 2,
          page: document.documentElement.scrollWidth <= innerWidth,
        }
      })
      expect(fits, pair).toEqual({ name: true, years: true, page: true })
    }
  })
