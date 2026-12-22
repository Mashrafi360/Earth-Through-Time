// Compress the masters from scripts/terrain.py for the browser.
// Usage: node scripts/terrain.mjs MASTERS
// Each colour channel holds an unrelated measurement, so chroma stays 4:4:4.
import sharp from 'sharp'
import {
  mkdirSync,
  rmSync,
  writeFileSync,
  statSync,
  readdirSync,
} from 'node:fs'

const from = process.argv[2],
  out = 'public/planet'
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const avif = (quality) => ({ quality, effort: 6, chromaSubsampling: '4:4:4' })
const open = (name) => sharp(`${from}/${name}.png`, { limitInputPixels: false })
const jobs = []
for (const [width, tag] of [
  [2048, 's'],
  [4096, 'm'],
]) {
  jobs.push(
    open('relief')
      .resize(width)
      .avif(avif(58))
      .toFile(`${out}/relief-${tag}.avif`),
  )
  jobs.push(
    open('water')
      .resize(width)
      .avif(avif(62))
      .toFile(`${out}/water-${tag}.avif`),
  )
}
jobs.push(open('ground').avif(avif(66)).toFile(`${out}/ground.avif`))
await Promise.all(jobs)
// Close views load only the tiles in sight.
for (const [name, q] of [
  ['relief', 54],
  ['water', 60],
])
  for (let y = 0; y < 4; y++)
    await Promise.all(
      Array.from({ length: 8 }, (_, x) =>
        open(name)
          .extract({ left: x * 1024, top: y * 1024, width: 1024, height: 1024 })
          .avif(avif(q))
          .toFile(`${out}/${name}-${x}-${y}.avif`),
      ),
    )
let total = 0
for (const f of readdirSync(out)) total += statSync(`${out}/${f}`).size
writeFileSync(
  `${out}/NOTICE.txt`,
  `Planet surface textures, derived by scripts/terrain.py and scripts/terrain.mjs.

Elevation and bathymetry: Terrain Tiles (Tilezen Joerd, formerly Mapzen), zoom 5, AWS Open Data.
Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration.
United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.
Contains data from ArcticDEM (DigitalGlobe, Inc. imagery; NSF awards 1043681, 1559691, 1542736);
Commonwealth of Australia (Geoscience Australia) 2017; offene Daten Oesterreichs DGM Oesterreich;
Open Government Licence Canada; Copernicus EU-DEM; INEGI 2016; Land Information New Zealand 2011;
Kartverket; UK Environment Agency 2015. Full terms: https://github.com/tilezen/joerd/blob/master/docs/attribution.md

Coastlines, islands, lakes, rivers and glaciers: Natural Earth 1:10m. Public domain.
Vegetation tint: Natural Earth cross-blended hypsometric tints. Public domain.

Changes: resampled, combined slopes at four scales, exaggerated relief, distance fields for shores and rivers.
Reservoirs were removed. All geography is modern and does not reconstruct past coastlines.
`,
)
console.log((total / 1e6).toFixed(1) + ' MB')
