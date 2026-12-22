// The world as rows of dots, for the small maps on tour and event cards.
// Modern land from Natural Earth on the Equal Earth projection, without Antarctica.
// Usage: node scripts/dots.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { HEIGHT, WIDTH, unequal } from '../src/planet/camera.ts'
const W = 112,
  size = WIDTH / W,
  H = Math.round(HEIGHT / size),
  file = 'src/time/dots.json',
  pack = JSON.parse(readFileSync('src/library/maps.json')).find(
    (m) => m.id === 'modern',
  ),
  land = JSON.parse(
    gunzipSync(readFileSync('public/maps/' + pack.file)),
  ).rows.filter((r) => r.key !== 'ATA'),
  boxes = land.flatMap((r) =>
    r.polygons.map((rings) => {
      const x = rings[0].map((p) => p[0]),
        y = rings[0].map((p) => p[1])
      return {
        rings,
        box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)],
      }
    }),
  )
const solid = (lon, lat) =>
  boxes.some(({ rings, box }) => {
    if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3])
      return false
    let odd = false
    for (const ring of rings)
      for (let i = 1; i < ring.length; i++) {
        const [ax, ay] = ring[i - 1],
          [bx, by] = ring[i]
        if (
          ay > lat !== by > lat &&
          lon < ax + ((lat - ay) / (by - ay)) * (bx - ax)
        )
          odd = !odd
      }
    return odd
  })
// Runs of land in each row. A dashed line with round ends draws them as dots.
let path = ''
for (let j = 0; j < H; j++) {
  let run = 0
  for (let i = 0; i <= W; i++) {
    const at =
      i < W &&
      unequal((i + 0.5) * size - WIDTH / 2, HEIGHT / 2 - (j + 0.5) * size)
    if (at && solid(...at)) run++
    else if (run) {
      path += `M${i - run} ${j}h${run - 1 || 0.01}`
      run = 0
    }
  }
}
const text = JSON.stringify({ w: W, h: H, path }) + '\n'
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) {
    console.error(file + ' is out of date. Run node scripts/dots.mjs')
    process.exit(1)
  }
  console.log('Dotted world map matches the modern land')
} else {
  writeFileSync(file, text)
  console.log(text.length + ' bytes')
}
