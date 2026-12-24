// Every age and every room of the gallery must keep its text readable and its mapped land unlike bare ground.
import { readFileSync } from 'node:fs'
import { ages, cover } from '../src/time/ages.ts'
import { hall, nights, plain, rooms } from '../src/time/rooms.ts'
const part = (h) =>
  [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
const light = (h) => {
  const [r, g, b] = part(h)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
function lab(h) {
  const [r, g, b] = part(h),
    l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b),
    m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
    s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
  return [
    0.2105 * l + 0.7936 * m - 0.0041 * s,
    1.978 * l - 2.4286 * m + 0.4506 * s,
    0.0259 * l + 0.7828 * m - 0.8087 * s,
  ]
}
const apart = (a, b) => Math.hypot(...lab(a).map((n, i) => n - lab(b)[i]))
const css = readFileSync('src/app/app.css', 'utf8')
const problems = []
const need = (ok, text) => ok || problems.push(text)
const walls = [...rooms, plain, ...nights, hall],
  gold = '#f0c04f',
  button = '#f4c54a'
for (const a of [...ages, cover, ...walls]) {
  for (const [x, y, min] of [
    ['ink', 'ground', 4.5],
    ['soft', 'ground', 4.5],
    ['on', 'accent', 4.5],
    ['pen', 'plate', 7],
    ['dim', 'plate', 4.5],
    ['accent', 'ground', 3],
  ]) {
    const c = contrast(a[x], a[y])
    need(c >= min, `${a.id}: ${x} on ${y} is ${c.toFixed(2)}, needs ${min}`)
  }
  need(a.washes.length === 8, `${a.id}: needs eight washes`)
  a.washes.forEach((w, i) => {
    need(
      contrast(a.line, w) >= 3,
      `${a.id}: map ink on ${w} is ${contrast(a.line, w).toFixed(2)}`,
    )
    need(
      apart(w, a.land) >= 0.08,
      `${a.id}: ${w} looks like bare ground (${apart(w, a.land).toFixed(3)})`,
    )
    a.washes
      .slice(0, i)
      .forEach((v) =>
        need(
          apart(w, v) >= 0.05,
          `${a.id}: ${w} and ${v} are too close (${apart(w, v).toFixed(3)})`,
        ),
      )
  })
}
for (const a of walls) {
  // Years, dates and links of a room are written in its deep colour.
  for (const [x, y, min] of [
    [a.accent, a.ground, 4.5],
    [a.accent, a.deep, 3],
    [a.soft, a.deep, 4.5],
    [gold, a.plate, 7],
  ])
    need(contrast(x, y) >= min, `${a.id}: ${x} on ${y} is hard to read`)
}
need(
  css.includes(`--gold: ${button};`) && button === cover.accent,
  'app.css: the gold of the buttons',
)
// What the page wears before its script has run.
const first = css.match(/\n\.day \{([^}]*)\}/)?.[1] ?? '',
  html = readFileSync('index.html', 'utf8')
need(css.includes(`--accent: ${gold};`), 'app.css: the gold of dark sheets')
for (const k of [...first.matchAll(/--(\w+): (#\w{6});/g)])
  need(plain[k[1]] === k[2], `app.css: .day has another --${k[1]}`)
need(
  [...first.matchAll(/--\w+: #\w{6};/g)].length === 12,
  'app.css: .day lacks a colour',
)
need(
  html.split(plain.ground).length === 3 &&
    html.includes(plain.ink) &&
    html.includes(`background: ${hall.ground}; color: ${hall.ink}`),
  'index.html: the first colours are not those of the pages',
)
if (problems.length) throw Error(problems.join('\n'))
console.log(
  `Checked ${ages.length} ages, their rooms, the hall and the front page: text contrast, map ink and wash separation`,
)
