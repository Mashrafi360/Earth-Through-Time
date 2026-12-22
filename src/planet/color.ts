export type RGB = [number, number, number]
const cache = new Map<string, RGB>()
export function rgb(hex: string): RGB {
  let v = cache.get(hex)
  if (!v) {
    v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB
    cache.set(hex, v)
  }
  return v
}
export const css = (c: RGB, a = 1) =>
  `rgb(${c.map((n) => Math.round(n * 255)).join(' ')} / ${a})`
const lin = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
const gam = (v: number) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
function lab([r, g, b]: RGB) {
  const R = lin(r),
    G = lin(g),
    B = lin(b),
    l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B),
    m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B),
    s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
// Mix in OKLab, so ramps stay even to the eye.
export function blend(a: RGB, b: RGB, t: number): RGB {
  const p = lab(a),
    q = lab(b),
    [L, A, B] = p.map((n, i) => n + (q[i] - n) * t),
    l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3,
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, gam(Math.max(0, v))))) as RGB
}
