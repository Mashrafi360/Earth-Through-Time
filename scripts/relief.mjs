// Draws relief maps from the planet's own textures. The relief, the coasts and the
// rivers are modern. Used by charts.mjs and grounds.mjs.
import sharp from 'sharp'
import { equal, unequal } from '../src/planet/camera.ts'

export const R = Math.PI / 180
// The whole world on the atlas's own projection, Equal Earth, round one meridian.
export const flat = (l0) => ({
  to([lon, lat]) {
    const [x, y] = equal(((lon - l0 + 540) % 360) - 180, lat)
    return [x, -y]
  },
  from(x, y) {
    const p = unequal(x, -y)
    return p && [p[0] + l0, p[1]]
  },
})
// Lambert's azimuthal equal-area projection, turned round its middle.
export function lens({ at: [l0, p0], turn = 0 }) {
  const s0 = Math.sin(p0 * R),
    c0 = Math.cos(p0 * R),
    st = Math.sin(turn * R),
    ct = Math.cos(turn * R)
  return {
    to([lon, lat]) {
      const l = (lon - l0) * R,
        s = Math.sin(lat * R),
        c = Math.cos(lat * R),
        k = Math.sqrt(2 / (1 + s0 * s + c0 * c * Math.cos(l))),
        x = k * c * Math.sin(l),
        y = -k * (c0 * s - s0 * c * Math.cos(l))
      return [x * ct - y * st, x * st + y * ct]
    },
    from(a, b) {
      const x = a * ct + b * st,
        y = a * st - b * ct,
        r = Math.hypot(x, y)
      if (r >= 2) return
      if (!r) return [l0, p0]
      const c = 2 * Math.asin(r / 2),
        sc = Math.sin(c),
        cc = Math.cos(c)
      return [
        l0 + Math.atan2(x * sc, r * c0 * cc - y * s0 * sc) / R,
        Math.asin(cc * s0 + (y * sc * c0) / r) / R,
      ]
    },
  }
}
// The planet's textures, put back together.
async function sheet(name) {
  const w = 8192,
    h = 4096,
    all = Buffer.alloc(w * h * 3)
  await Promise.all(
    Array.from({ length: 32 }, async (_, i) => {
      const x = i % 8,
        y = i >> 3,
        t = await sharp(`public/planet/${name}-${x}-${y}.avif`)
          .removeAlpha()
          .raw()
          .toBuffer()
      for (let j = 0; j < 1024; j++)
        t.copy(
          all,
          ((y * 1024 + j) * w + x * 1024) * 3,
          j * 3072,
          (j + 1) * 3072,
        )
    }),
  )
  return { w, h, all }
}
const load = async () => {
  const [relief, water] = await Promise.all([sheet('relief'), sheet('water')]),
    g = await sharp('public/planet/ground.avif')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    ground = { w: g.info.width, h: g.info.height, all: g.data }
  return { relief, water, ground }
}
let sheets
// The value between four texels.
function pick({ w, h, all }, lon, lat, c) {
  const x = (((((lon + 180) / 360) % 1) + 1) % 1) * w - 0.5,
    y = Math.min(h - 1.001, Math.max(0, ((90 - lat) / 180) * h - 0.5)),
    i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j,
    v = (p, q) => all[(q * w + ((p + w) % w)) * 3 + c]
  return (
    ((v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) +
      (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b) /
    255
  )
}
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  clamp = (n) => Math.min(1, Math.max(0, n)),
  LOOK = {
    deep: hex('#0b1429'),
    shoal: hex('#1b2f55'),
    low: hex('#76694f'),
    high: hex('#c6b48e'),
    dark: hex('#1f1c2a'),
    light: hex('#f6e2b8'),
    river: hex('#24355a'),
  }
// Draws one view, W by H, into a file.
export async function draw({ eye, k, x, y, W, H }, to, quality = 78) {
  const N = 2,
    { relief, water, ground } = await (sheets ??= load()),
    look = LOOK,
    px = Buffer.alloc(W * N * H * N * 3)
  for (let j = 0; j < H * N; j++)
    for (let i = 0; i < W * N; i++) {
      const u = ((i + 0.5) / N - x) / k,
        v = ((j + 0.5) / N - y) / k,
        p = eye.from(u, v)
      let c = look.deep
      if (p) {
        const [lon, lat] = p,
          // Which way the upper left corner of the page lies, here.
          q = eye.from(u - 0.0008, v - 0.0011) ?? p,
          e = (((q[0] - lon + 540) % 360) - 180) * Math.cos(lat * R),
          n = q[1] - lat,
          far = Math.hypot(e, n) || 1,
          tilt =
            -(
              (pick(relief, lon, lat, 0) - 0.5) * e +
              (pick(relief, lon, lat, 1) - 0.5) * n
            ) / far,
          shore = (pick(water, lon, lat, 0) - 0.5) * 64,
          // One texel of the coast on this page, for a clean edge.
          edge = clamp(shore * k * N * ((2 * Math.PI) / 8192) + 0.5),
          high = clamp((pick(ground, lon, lat, 0) - 1 / 3) * 1.9)
        let sea = mix(
            look.deep,
            look.shoal,
            Math.exp(Math.min(0, shore) / 9) * 0.9,
          ),
          land = mix(look.low, look.high, high)
        land =
          tilt < 0
            ? mix(land, look.dark, clamp(-tilt * 1.9))
            : mix(land, look.light, clamp(tilt * 1.25))
        land = mix(
          land,
          look.dark,
          clamp((0.5 - pick(relief, lon, lat, 2)) * 1.1),
        )
        land = mix(
          land,
          look.river,
          clamp(pick(water, lon, lat, 1) - 0.55) * 1.2,
        )
        c = mix(sea, land, edge)
      }
      const o = (j * W * N + i) * 3
      px[o] = c[0]
      px[o + 1] = c[1]
      px[o + 2] = c[2]
    }
  await sharp(px, { raw: { width: W * N, height: H * N, channels: 3 } })
    .resize(W, H)
    .webp({ quality, effort: 6 })
    .toFile(to)
}
