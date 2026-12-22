// Tileable material texture: ragged noise, crackle and cloud in R, G and B.
// Usage: node scripts/grain.mjs
import sharp from 'sharp'
const N = 512
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const smooth = (t) => t * t * (3 - 2 * t)
function lattice(n) {
  const v = Float32Array.from({ length: n * n }, random)
  return (x, y) => {
    const fx = (x / N) * n,
      fy = (y / N) * n,
      ix = Math.floor(fx),
      iy = Math.floor(fy),
      tx = smooth(fx - ix),
      ty = smooth(fy - iy),
      at = (i, j) => v[(((j % n) + n) % n) * n + (((i % n) + n) % n)]
    return (
      (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) +
      (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty
    )
  }
}
const octaves = (start, count) => {
  const layers = Array.from({ length: count }, (_, i) => lattice(start << i))
  return (x, y) => {
    let sum = 0,
      total = 0
    layers.forEach((f, i) => {
      sum += f(x, y) / 2 ** i
      total += 1 / 2 ** i
    })
    return sum / total
  }
}
const cells = (n) => {
  const p = Array.from({ length: n * n }, () => [random(), random()])
  return (x, y) => {
    const fx = (x / N) * n,
      fy = (y / N) * n
    let a = 9,
      b = 9
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const cx = Math.floor(fx) + i,
          cy = Math.floor(fy) + j,
          q = p[((cy + n * 4) % n) * n + ((cx + n * 4) % n)],
          d = Math.hypot(cx + q[0] - fx, cy + q[1] - fy)
        if (d < a) {
          b = a
          a = d
        } else if (d < b) b = d
      }
    return b - a
  }
}
const cloud = octaves(4, 5),
  ragged = octaves(8, 6),
  wide = cells(9),
  tight = cells(26),
  bend = octaves(8, 3),
  data = Buffer.alloc(N * N * 3)
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    const w = (bend(x, y) - 0.5) * 26,
      crack = Math.max(
        1 - Math.min(1, wide(x + w, y - w) / 0.045),
        0.55 * (1 - Math.min(1, tight(x + w, y - w) / 0.07)),
      ),
      i = (y * N + x) * 3
    data[i + 1] = 255 * crack
    data[i + 2] =
      255 * Math.min(1, Math.max(0, (cloud(x, y) - 0.5) * 1.9 + 0.5))
    data[i] = 255 * Math.min(1, Math.max(0, (ragged(x, y) - 0.5) * 2.1 + 0.5))
  }
await sharp(data, { raw: { width: N, height: N, channels: 3 } })
  .avif({ quality: 62, chromaSubsampling: '4:4:4' })
  .toFile('public/planet/grain.avif')
