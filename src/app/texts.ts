import { norm } from '../library/norm'

// What the search reads besides the names. scripts/texts.mjs makes the file.
export type Texts = {
  people: [id: string, text: string][]
  events: [id: string, text: string][]
  stops: [id: string, name: string, place: string, date: string, text: string][]
  pictures: [id: string, name: string, place: string, date: string][]
}
let job: Promise<Texts> | undefined
export const loadTexts = () =>
  (job ??= fetch('/library/texts.json')
    .then((r) =>
      r.ok ? (r.json() as Promise<Texts>) : Promise.reject(Error()),
    )
    .catch((e) => {
      job = undefined
      throw e
    }))

// Words that say nothing about what is looked for.
const small = new Set(
  'the a an of in on at to and or for by with from is was were are be did do does who what when where why how which about'.split(
    ' ',
  ),
)
// The words of a question, without the small ones and without a plural s, so
// that “the pyramids” also finds the Great Pyramid.
export const wordsOf = (q: string) => {
  const all = norm(q).trim().split(' ').filter(Boolean),
    big = all.filter((w) => !small.has(w))
  return (big.length ? big : all).map((w) =>
    w.length > 4 && /[^su]s$/.test(w) ? w.slice(0, -1) : w,
  )
}
export const has = (text: string, words: string[]) =>
  words.every((w) => text.includes(' ' + w))
// In running text a short word has to stand alone, or “tea” finds “tear”.
const stands = (text: string, w: string) =>
  w.length > 3
    ? text.includes(' ' + w)
    : (text + ' ').includes(' ' + w + ' ') ||
      (text + ' ').includes(' ' + w + 's ')
// All words in one passage. Its subject belongs to each of them.
export const tells = (text: string, words: string[], about = '') =>
  text.split('\n').some((line) => {
    const n = ' ' + norm(about + ' ' + line)
    return words.every((w) => stands(n, w))
  })

// The part of a text where the words stand, for the line under a result.
export function excerpt(text: string, words: string[], room = 84) {
  // An event is written as “Title: what happened”. The title comes along only
  // where the words are in it.
  const told: string[] = [],
    titled: string[] = []
  for (const line of text.split('\n')) {
    const [, title, rest] = /^([^.?!:]{3,70}): (\p{Lu}.*)$/u.exec(line) ?? [],
      parts = (rest ?? line).match(/\S.*?(?:[.?!](?= \p{Lu}|$)|$)/gu) ?? []
    told.push(...parts)
    if (title) titled.push(title + ': ' + parts[0])
  }
  const lines = [...told, ...titled]
  const best = lines
    .map((l) => {
      const n = ' ' + norm(l)
      return { l, n: words.filter((w) => stands(n, w)).length }
    })
    .reduce((a, b) => (b.n > a.n ? b : a))
  if (best.l.length <= room) return best.l
  const parts = best.l.split(' '),
    hit = parts.findIndex((p) => words.some((w) => stands(' ' + norm(p), w)))
  // Words are added on both sides until the line is full.
  let from = Math.max(0, hit),
    to = from + 1,
    size = parts[from].length
  for (;;) {
    const back = from > 0 && parts[from - 1].length + 1,
      on = to < parts.length && parts[to].length + 1
    if (back && size + back <= room && (hit - from < 4 || !on)) {
      size += back
      from--
    } else if (on && size + on <= room) {
      size += on
      to++
    } else break
  }
  return (
    (from ? '…' : '') +
    parts
      .slice(from, to)
      .join(' ')
      .replace(/[,;:]$/, '') +
    (to < parts.length ? '…' : '')
  )
}

// How many letters are wrong, missing, too many or swapped. Stops past `most`.
function distance(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let before: number[] = [],
    last = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      row[j] = Math.min(
        last[j] + 1,
        row[j - 1] + 1,
        last[j - 1] + (same ? 0 : 1),
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        row[j] = Math.min(row[j], before[j - 2] + 1)
    }
    if (Math.min(...row) > most) return most + 1
    before = last
    last = row
  }
  return last[b.length]
}
const letters = (w: string) => [...w].sort().join('')
// The same question with its spelling mended, the likeliest one first. `count`
// holds every word of the atlas and how often it comes.
export function mended(q: string, count: Map<string, number>) {
  const asked = wordsOf(q)
  if (!asked.length || asked.length > 4) return []
  const choices = asked.map((w) => {
    const near: [word: string, cost: number][] = count.has(w) ? [[w, 0]] : []
    const most = w.length < 4 ? 0 : w.length < 8 ? 1 : 2
    if (most)
      for (const [word, n] of count) {
        if (
          word === w ||
          word.length < 4 ||
          Math.abs(word.length - w.length) > 2
        )
          continue
        const d = distance(w, word, 2)
        if (d <= most || (d === 2 && letters(w) === letters(word)))
          near.push([
            word,
            d + (word[0] === w[0] ? 0 : 0.6) - Math.min(0.4, Math.log10(n) / 5),
          ])
      }
    return near.sort((a, b) => a[1] - b[1]).slice(0, 8)
  })
  return choices
    .reduce<[string[], number][]>(
      (all, near) =>
        all.flatMap(([words, cost]) =>
          near.map(([w, c]): [string[], number] => [[...words, w], cost + c]),
        ),
      [[[], 0]],
    )
    .sort((a, b) => a[1] - b[1])
    .slice(0, 40)
    .map(([words]) => words.join(' '))
    .filter((w) => w !== asked.join(' '))
}
