// The small relief and water that let the globe come into sight early on a slow
// line. The larger ones take their place as soon as they are there.
// Usage: node scripts/first.mjs [--check]
import sharp from 'sharp'

const size = { width: 1024, height: 512 },
  small = (name) =>
    sharp(`public/planet/${name}-s.avif`).resize(size.width, size.height, {
      kernel: 'lanczos3',
    }),
  faults = []
for (const name of ['relief', 'water']) {
  const file = `public/planet/${name}-t.avif`
  if (!process.argv.includes('--check'))
    await small(name)
      .avif({ quality: 58, effort: 6, chromaSubsampling: '4:4:4' })
      .toFile(file)
  const [made, asked] = await Promise.all(
    [sharp(file), small(name)].map((i) =>
      i.removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ),
  ).catch(() => [])
  if (
    made?.info.width !== size.width ||
    made.info.height !== size.height ||
    made.data.length !== asked.data.length
  ) {
    faults.push(file + ' is missing or has another size')
    continue
  }
  const off =
    made.data.reduce((sum, v, i) => sum + Math.abs(v - asked.data[i]), 0) /
    made.data.length
  // Different pictures are off by far more than the loss of detail.
  if (off > 9) faults.push(`${file} does not show the same as the larger one`)
}
if (faults.length) {
  console.error(faults.join('\n'))
  process.exit(1)
}
console.log('The first relief and water match the larger ones')
