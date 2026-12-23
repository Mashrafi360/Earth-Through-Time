// Five questions for each day of the calendar, the same for everybody. All of
// them come from what the atlas holds. Nothing here is written by hand, so the
// rules below keep every question fair, and tests/daily.spec.ts deals years of
// days to check them.
export type Event = {
  id: string
  year: number
  title: string
  place: string
  at: number[]
}
export type Thing = { id: string; name: string; date: string; year: number }
export type Land = { id: string; name: string; region: string; year: number }
export type Stock = { events: Event[]; things: Thing[]; lands: Land[] }
export type Kind = 'first' | 'when' | 'where' | 'made' | 'whose'
export type Question = {
  kind: Kind
  // The event, object or civilization it is about.
  id: string
  // What there is to choose from, as ids of the same kind.
  options: string[]
  // Which of them is right.
  right: number
}
// A small seeded generator, so that a day always deals the same hand.
function dice(seed: string) {
  let a = 2166136261
  for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function mix<T>(list: readonly T[], roll: () => number) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
// The number of a day on the reader's own calendar.
export const dayOf = (d: Date) =>
  Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)

// Years this close together would make a guess a matter of luck.
const room = (year: number) =>
  year < 0 ? 300 : year < 1000 ? 200 : year < 1700 ? 90 : 25
const apart = (a: number, b: number, times = 1) =>
  Math.abs(a - b) >= Math.max(room(a), room(b)) * times
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((w) => w.length > 3)
// A title must not give its own place away.
const tells = (e: Event) => {
  const title = words(e.title)
  return words(e.place).some((w) =>
    title.some(
      (t) => t.startsWith(w.slice(0, 5)) || w.startsWith(t.slice(0, 5)),
    ),
  )
}
const far = (a: Event, b: Event) => {
  const [x, y] = [a, b].map((e) => [
    (e.at[0] * Math.PI) / 180,
    (e.at[1] * Math.PI) / 180,
  ])
  return (
    Math.acos(
      Math.min(
        1,
        Math.sin(x[1]) * Math.sin(y[1]) +
          Math.cos(x[1]) * Math.cos(y[1]) * Math.cos(x[0] - y[0]),
      ),
    ) *
      6371 >
    2500
  )
}
export function five(day: number, stock: Stock): Question[] {
  const roll = dice('day ' + day),
    used = new Set<string>()
  // Everything of a kind has its turn before anything comes back.
  const turn = <T extends { id: string }>(kind: Kind, list: T[]) => {
    const n = list.length,
      order = mix(list, dice(kind + Math.floor(day / n)))
    let i = day % n
    while (used.has(order[i].id)) i = (i + 1) % n
    used.add(order[i].id)
    return order[i]
  }
  // Some more to choose from, each one clear of all the others. The ones from
  // nearby times come first, so that nobody can rule them out at a glance.
  const among = <T extends { id: string; year: number }>(
    own: T,
    list: T[],
    size: number,
    clear: (a: T, b: T) => boolean,
    order: (a: T, b: T) => number = () => 0,
  ) => {
    const all = [own]
    const mixed = mix(list, roll),
      near = (o: T) => Math.abs(own.year - o.year) < room(own.year) * 14
    for (const o of [...mixed.filter(near), ...mixed.filter((o) => !near(o))]) {
      if (all.length === size) break
      if (o.id !== own.id && all.every((a) => clear(a, o))) all.push(o)
    }
    return mix(all, roll).sort(order)
  }
  const ask = <T extends { id: string }>(
    kind: Kind,
    own: T,
    all: T[],
  ): Question => ({
    kind,
    id: own.id,
    options: all.map((o) => o.id),
    right: all.indexOf(own),
  })
  const inTime = (a: { year: number }, b: { year: number }) => a.year - b.year,
    dated = stock.events.filter((e) => !/\d/.test(e.title)),
    { things, lands } = stock
  const made = turn('made', things),
    whose = turn('whose', lands),
    where = turn(
      'where',
      stock.events.filter((e) => !tells(e)),
    ),
    when = turn('when', dated),
    one = turn('first', dated),
    three = among(
      one,
      dated.filter((e) => e === one || !used.has(e.id)),
      3,
      (a, b) => apart(a.year, b.year),
    ),
    first = three.reduce((a, b) => (b.year < a.year ? b : a))
  return mix(
    [
      ask(
        'made',
        made,
        among(
          made,
          things,
          4,
          // Many objects are dated to a span of years, so these need more room.
          (a, b) => apart(a.year, b.year, 1.6) && a.date !== b.date,
          inTime,
        ),
      ),
      ask(
        'whose',
        whose,
        among(whose, lands, 4, (a, b) => a.region !== b.region),
      ),
      ask(
        'where',
        where,
        among(where, stock.events, 4, (a, b) => far(a, b)),
      ),
      ask(
        'when',
        when,
        among(when, dated, 4, (a, b) => apart(a.year, b.year), inTime),
      ),
      ask('first', first, three),
    ],
    roll,
  )
}
