// Every age must keep its text readable and its mapped land unlike bare ground.
import { ages, cover } from '../src/time/ages.ts'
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
const problems = []
const need = (ok, text) => ok || problems.push(text)
for (const a of [...ages, cover]) {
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
if (problems.length) throw Error(problems.join('\n'))
console.log(
  `Checked ${ages.length} ages and the front page: text contrast, map ink and wash separation`,
)
