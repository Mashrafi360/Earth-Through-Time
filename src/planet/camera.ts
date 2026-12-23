// One camera for a globe that can unroll into an equal-area map.
export type View = {
  lon: number
  lat: number
  zoom: number
  tilt: number
  flat: number
  // Shift of the planet's centre, as a share of the stage.
  x: number
  y: number
  // Size at zoom 1, as a share of the default fit.
  fit: number
}
export type Stage = { w: number; h: number }
const R = Math.PI / 180
export const clamp = (n: number, a: number, b: number) =>
  Math.min(b, Math.max(a, n))
export const wrap = (n: number) => ((((n + 180) % 360) + 360) % 360) - 180
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
// Equal Earth. Šavrič, Patterson & Jenny, 2018.
const A = [1.340264, -0.081106, 0.000893, 0.003796]
export function equal(lon: number, lat: number): [number, number] {
  const t = Math.asin((Math.sqrt(3) / 2) * Math.sin(lat * R)),
    t2 = t * t,
    t6 = t2 ** 3
  return [
    (2 * Math.sqrt(3) * lon * R * Math.cos(t)) /
      (3 * (9 * A[3] * t6 * t2 + 7 * A[2] * t6 + 3 * A[1] * t2 + A[0])),
    t * (A[3] * t6 * t2 + A[2] * t6 + A[1] * t2 + A[0]),
  ]
}
export function unequal(x: number, y: number): [number, number] | undefined {
  // Beyond the poles the steps below do not settle, and would name some place.
  if (Math.abs(y) > HEIGHT / 2) return
  let t = y
  for (let i = 0; i < 12; i++) {
    const t2 = t * t,
      t6 = t2 ** 3,
      f = t * (A[3] * t6 * t2 + A[2] * t6 + A[1] * t2 + A[0]) - y,
      d = 9 * A[3] * t6 * t2 + 7 * A[2] * t6 + 3 * A[1] * t2 + A[0]
    t -= f / d
  }
  const t2 = t * t,
    t6 = t2 ** 3,
    s = Math.sin(t) / (Math.sqrt(3) / 2)
  if (Math.abs(s) > 1) return
  const lon =
    (3 * x * (9 * A[3] * t6 * t2 + 7 * A[2] * t6 + 3 * A[1] * t2 + A[0])) /
    (2 * Math.sqrt(3) * Math.cos(t))
  if (Math.abs(lon) > Math.PI) return
  return [lon / R, Math.asin(s) / R]
}
export const WIDTH = 2 * 2.7066,
  HEIGHT = 2 * 1.3173
// Lens and distance in pixels per unit, shared by the shader and the overlays.
export function lens(v: View, s: Stage) {
  const f = s.h * 2.3,
    radius = Math.min(s.w, s.h) * 0.41 * v.fit,
    globe = f / (Math.hypot(1, f / radius) - 1),
    sheet = Math.min((s.w * 0.94) / WIDTH, (s.h * 0.8) / HEIGHT) * v.fit,
    scale = Math.exp(mix(Math.log(globe), Math.log(sheet), v.flat)) * v.zoom
  return {
    f,
    scale,
    alt: f / scale,
    cx: s.w * (0.5 + v.x),
    cy: s.h * (0.5 + v.y),
    // Apparent radius of the limb.
    radius: f / Math.sqrt((1 + f / scale) ** 2 - 1),
  }
}
export type Spot = {
  x: number
  y: number
  z: number
  front: boolean
  // 1 where the ground faces the eye, 0 at the edge of the globe.
  face: number
}
export function projector(v: View, s: Stage) {
  const l = lens(v, s),
    sin = Math.sin(v.lat * R),
    cos = Math.cos(v.lat * R),
    ts = Math.sin(v.tilt * R),
    tc = Math.cos(v.tilt * R),
    [, oy] = equal(0, v.lat)
  return (lon: number, lat: number, up = 0): Spot => {
    const dl = wrap(lon - v.lon) * R,
      cl = Math.cos(lat * R),
      h = 1 + up,
      gx = cl * Math.sin(dl),
      gy = Math.sin(lat * R),
      gz = cl * Math.cos(dl)
    let x = gx * h,
      y = (gy * cos - gz * sin) * h,
      z = (gz * cos + gy * sin) * h - 1
    const nz = gz * cos + gy * sin,
      ny = gy * cos - gz * sin
    if (v.flat > 0) {
      const [ex, ey] = equal(dl / R, lat)
      x = mix(x, ex, v.flat)
      y = mix(y, ey - oy, v.flat)
      z = mix(z, up, v.flat)
    }
    const Y = y * tc + z * ts,
      Z = -y * ts + z * tc - l.alt
    // Visible when the surface faces the eye.
    const face = -(x * gx + Y * (ny * tc + nz * ts) + Z * (-ny * ts + nz * tc))
    return {
      x: l.cx + (l.f * x) / -Z,
      y: l.cy - (l.f * Y) / -Z,
      z: -Z,
      front: Z < 0 && (v.flat > 0.5 || face > 0.02),
      face: v.flat > 0.5 ? 1 : face / Math.hypot(x, Y, Z),
    }
  }
}
export function locate(
  v: View,
  s: Stage,
  px: number,
  py: number,
): [number, number] | undefined {
  const l = lens(v, s),
    ts = Math.sin(v.tilt * R),
    tc = Math.cos(v.tilt * R)
  const dx = (px - l.cx) / l.f,
    dy = -(py - l.cy) / l.f
  // Undo the tilt around the point under the centre of the view.
  const turn = (y: number, z: number) => [y * tc - z * ts, y * ts + z * tc]
  const [oy, oz] = turn(0, l.alt),
    [ry, rz] = turn(dy, -1)
  if (v.flat > 0.5) {
    const t = -oz / rz
    if (!(t > 0)) return
    const [, c] = equal(0, v.lat),
      p = unequal(dx * t, oy + ry * t + c)
    return p && [wrap(p[0] + v.lon), p[1]]
  }
  const O = [0, oy, oz + 1],
    a = dx * dx + ry * ry + rz * rz,
    b = O[1] * ry + O[2] * rz,
    c = O[1] ** 2 + O[2] ** 2 - 1,
    d = b * b - a * c
  if (d < 0) return
  const t = (-b - Math.sqrt(d)) / a
  if (t < 0) return
  const x = dx * t,
    y = O[1] + ry * t,
    z = O[2] + rz * t,
    sin = Math.sin(v.lat * R),
    cos = Math.cos(v.lat * R),
    gy = clamp(y * cos + z * sin, -1, 1),
    gz = z * cos - y * sin
  return [wrap(v.lon + Math.atan2(x, gz) / R), Math.asin(gy) / R]
}
export function distance(a: [number, number], b: [number, number]) {
  const h =
    Math.sin(((b[1] - a[1]) * R) / 2) ** 2 +
    Math.cos(a[1] * R) *
      Math.cos(b[1] * R) *
      Math.sin((wrap(b[0] - a[0]) * R) / 2) ** 2
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}
// Points along the great circle between two places.
export function between(
  a: [number, number],
  b: [number, number],
  t: number,
): [number, number] {
  const d = distance(a, b)
  if (d < 1e-5) return b
  const p = Math.sin((1 - t) * d) / Math.sin(d),
    q = Math.sin(t * d) / Math.sin(d),
    c = (l: [number, number]) => [
      Math.cos(l[1] * R) * Math.cos(l[0] * R),
      Math.cos(l[1] * R) * Math.sin(l[0] * R),
      Math.sin(l[1] * R),
    ],
    A = c(a),
    B = c(b),
    [x, y, z] = A.map((n, i) => n * p + B[i] * q)
  return [Math.atan2(y, x) / R, Math.atan2(z, Math.hypot(x, y)) / R]
}
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
// A flight under way. It ends with true once it is there, or with false when a
// hand or another flight took over.
export type Trip = {
  from: number
  time: number
  // How far it has come, from 0 to 1.
  t: number
  at: (t: number) => View
  // Its way across the page, once that has changed during the flight.
  seat?: (t: number) => Pick<View, 'x' | 'y' | 'fit'>
  goal: Partial<View>
  done: (there: boolean) => void
}
// Give a flight another place to end on the page, without a jump on the way.
export function redirect(trip: Trip, now: View, to: Partial<View>) {
  const e = Math.min(0.9999, ease(trip.t)),
    was = trip.goal,
    goal = { ...was, ...to },
    line = (k: 'x' | 'y' | 'fit') => {
      const end = goal[k] ?? now[k],
        // What stood in its place already stands in the new one at once.
        there = Math.abs(now[k] - (was[k] ?? NaN)) < 1e-3,
        start = there ? end : (now[k] - end * e) / (1 - e)
      return (t: number) => mix(start, end, ease(t))
    },
    [x, y, fit] = [line('x'), line('y'), line('fit')]
  trip.goal = goal
  trip.seat = (t) => ({ x: x(t), y: y(t), fit: fit(t) })
}
// Travel that lifts away from the ground on long journeys.
export function flight(from: View, to: Partial<View>) {
  const end = { ...from, ...to },
    a: [number, number] = [from.lon, from.lat],
    b: [number, number] = [end.lon, end.lat],
    d = distance(a, b),
    low = Math.min(from.zoom, end.zoom),
    peak = Math.max(0.85, Math.min(low, 1.5 / (d + 0.2))),
    lift = d > 0.05 ? Math.log(low / peak) : 0
  const time = clamp(
    420 +
      d * 950 +
      Math.abs(Math.log(end.zoom / from.zoom)) * 420 +
      lift * 380 +
      Math.abs(end.flat - from.flat) * 1100,
    500,
    2800,
  )
  return {
    time,
    at(t: number): View {
      const e = ease(t),
        [lon, lat] = between(a, b, e)
      return {
        lon,
        lat,
        zoom: Math.exp(
          mix(Math.log(from.zoom), Math.log(end.zoom), e) -
            lift * 4 * e * (1 - e),
        ),
        tilt: mix(from.tilt, end.tilt, e),
        flat: mix(from.flat, end.flat, e),
        x: mix(from.x, end.x, e),
        y: mix(from.y, end.y, e),
        fit: mix(from.fit, end.fit, e),
      }
    },
  }
}
