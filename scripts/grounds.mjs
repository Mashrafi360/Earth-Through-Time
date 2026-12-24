// Still maps for the reading pages. A civilization gets one relief map that holds
// every date it is mapped on, with its outline and its capital at each of them. An
// event gets the land around its place. Relief, coasts and rivers are modern. The
// outlines are those of the surveys, thinned for a small page and never moved.
// Usage: node scripts/grounds.mjs [--check] [--only=id,id]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { MODERN } from '../src/dates.ts'
import { profiles } from '../src/library/records.ts'
import { area, rows, thin } from './extents.mjs'
import { draw, flat, lens, R } from './relief.mjs'

const W = 960,
  H = 600,
  out = 'public/ground',
  read = (f) => JSON.parse(readFileSync(f, 'utf8')),
  sites = read('src/story/sites.json'),
  cities = read('public/library/cities.json'),
  moments = read('src/time/moments.json'),
  // The Earth's radius on these maps, so a scale can be given in kilometres.
  KM = 6371
// Empires over all oceans are shown on the whole world, cut where they had no land.
const MIDDLE = { britain: 10, spain: 10 }
// Straight edges bend on the page, so long ones get points between.
const dense = (ring) =>
  ring.flatMap((p, i) => {
    const q = ring[i + 1]
    if (!q) return [p]
    const n = Math.ceil(
      Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / 2,
    )
    return Array.from({ length: n || 1 }, (_, k) => [
      p[0] + ((q[0] - p[0]) * k) / (n || 1),
      p[1] + ((q[1] - p[1]) * k) / (n || 1),
    ])
  })
const middle = (points) => {
  const v = [0, 0, 0]
  for (const [lon, lat, w] of points) {
    v[0] += w * Math.cos(lat * R) * Math.cos(lon * R)
    v[1] += w * Math.cos(lat * R) * Math.sin(lon * R)
    v[2] += w * Math.sin(lat * R)
  }
  return [
    Math.atan2(v[1], v[0]) / R,
    Math.atan2(v[2], Math.hypot(v[0], v[1])) / R,
  ]
}
const apart = ([a, b], [c, d]) =>
  Math.acos(
    Math.min(
      1,
      Math.sin(b * R) * Math.sin(d * R) +
        Math.cos(b * R) * Math.cos(d * R) * Math.cos((a - c) * R),
    ),
  ) / R
// The view that holds a set of places, never closer than some 1,100 km across.
function hold(points, at, room, eye = lens({ at })) {
  const on = points.map(eye.to),
    xs = on.map((p) => p[0]),
    ys = on.map((p) => p[1]),
    [a, b, c, d] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    ],
    k = Math.min(
      (W - 2 * room) / (b - a),
      (H - 2 * room) / (d - c),
      (W / 1100) * KM,
    )
  return {
    eye,
    k,
    x: W / 2 - (k * (a + b)) / 2,
    y: H / 2 - (k * (c + d)) / 2,
    W,
    H,
  }
}
const put = (v, p) => {
  const [x, y] = v.eye.to(p)
  return [
    Math.round((x * v.k + v.x) * 10) / 10,
    Math.round((y * v.k + v.y) * 10) / 10,
  ]
}
function civil(p) {
  const maps = p.maps
    .map(([y, code]) => [y || MODERN, rows(y || MODERN).get(code)])
    .filter(([, r]) => r)
    .sort((a, b) => a[0] - b[0])
  if (!maps.length) {
    const s = sites[p.id]
    return {
      view: hold([s.at], s.at, 0),
      data: { dates: [] },
    }
  }
  // Every piece of land that counts, on any date.
  const parts = maps.flatMap(([, r]) => {
      const sized = r.polygons.map((poly) => {
          const xs = poly[0].map((q) => q[0] * Math.cos(q[1] * R)),
            flatRing = poly[0].map((q, i) => [xs[i], q[1]])
          return [Math.abs(area(flatRing)), poly[0]]
        }),
        most = Math.max(...sized.map((s) => s[0]))
      return sized.filter((s) => s[0] > most * 0.03)
    }),
    points = parts.flatMap(([w, ring]) =>
      ring.map((q) => [q[0], q[1], w / ring.length]),
    ),
    at = middle(points),
    reach = Math.max(...points.map((q) => apart(at, q))),
    view =
      reach > 78
        ? hold(points, at, 40, flat(MIDDLE[p.id]))
        : hold(points, at, 74)
  const path = (r) =>
    r.polygons
      .flatMap((poly) => poly)
      .map((ring) => {
        const on = dense(ring).map((q) => put(view, q))
        // A ring across the edge of the page or the back of the globe is left out.
        for (let i = 1; i < on.length; i++)
          if (
            Math.hypot(on[i][0] - on[i - 1][0], on[i][1] - on[i - 1][1]) >
            W / 2
          ) {
            console.warn(p.id + ' loses a ring at the edge of its page')
            return ''
          }
        if (Math.abs(area(on)) < 3) return ''
        const q = thin(on, 0.9)
          .slice(0, -1)
          // Half a pixel is as fine as the page shows.
          .map((v) => v.map((n) => Math.round(n * 2)))
        return q.length < 3
          ? ''
          : 'M' +
              q[0].join(' ') +
              'l' +
              q
                .slice(1)
                .map((v, i) => [v[0] - q[i][0], v[1] - q[i][1]].join(' '))
                .join(' ') +
              'z'
      })
      .join('')
  const record = read(`public/library/${p.id}.json`)
  return {
    view,
    data: {
      dates: maps.map(([y, r]) => {
        const c = record.capitals?.find((c) => (c.year || MODERN) === y),
          at = c && cities[c.city]?.[0]?.point
        return [y, path(r), ...(at ? [[c.name, ...put(view, at)]] : [])]
      }),
    },
  }
}
const only = process.argv
    .find((a) => a.startsWith('--only='))
    ?.slice(7)
    .split(','),
  check = process.argv.includes('--check'),
  jobs = [
    ...profiles.map((p) => [p.id, () => civil(p)]),
    // The place of an event lies in the middle.
    ...moments.map((m) => [
      'at-' + m.id,
      () => ({
        view: {
          eye: lens({ at: m.at }),
          k: (W / 3400) * KM,
          x: W / 2,
          y: H / 2,
          W,
          H,
        },
      }),
    ]),
  ]
mkdirSync(out, { recursive: true })
const stale = []
for (const [id, make] of jobs) {
  if (only && !only.includes(id)) continue
  const { view, data } = make(),
    pic = `${out}/${id}.webp`,
    file = `${out}/${id}.json`,
    text = data && JSON.stringify(data) + '\n'
  if (check) {
    if (
      !existsSync(pic) ||
      (text && (!existsSync(file) || readFileSync(file, 'utf8') !== text))
    )
      stale.push(id)
    continue
  }
  await draw(view, pic, 72)
  if (text) writeFileSync(file, text)
}
if (stale.length) {
  console.error(
    'Maps out of date: ' + stale.join(', ') + '. Run node scripts/grounds.mjs',
  )
  process.exit(1)
}
if (check)
  console.log(jobs.length + ' maps of the reading pages match their records')
