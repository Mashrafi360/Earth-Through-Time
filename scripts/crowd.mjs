// World population by date, in millions, for the crowd in Everyone alive.
// Before 1960 the Census Bureau's summary of lowest and highest estimates,
// then the World Bank's yearly figure. Only published dates are used.
// Usage: node scripts/crowd.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const read = (f) => JSON.parse(readFileSync(f)),
  metric = read('src/studies/metrics.json').find((m) => m.id === 'SP.POP.TOTL'),
  rows = JSON.parse(gunzipSync(readFileSync('public/series/' + metric.file)))
    .rows.WLD,
  text =
    JSON.stringify([
      ...read('src/studies/early.json').rows,
      ...[1960, 1970, 1975, 1980, 1990, 2000, 2010, 2020, 2024].map((y) => {
        const n = Math.round(Number(rows[y]) / 1e6)
        return [y, n, n]
      }),
    ]) + '\n',
  file = 'src/compare/crowd.json'
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) {
    console.error(file + ' is out of date. Run node scripts/crowd.mjs')
    process.exit(1)
  }
  console.log('World population steps match their sources')
} else writeFileSync(file, text)
