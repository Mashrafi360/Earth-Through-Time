import { years, entry, validate } from '../src/data/political.ts'
import { nameOf } from '../src/data/names.ts'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const groups = new Map()
for (const year of years) {
  const s = validate(
    JSON.parse(gunzipSync(readFileSync('public/history/' + entry(year).file))),
    year,
  )
  for (const r of s.rows) {
    const name = nameOf(r, year)
    const key = [name, r.gwcode, r.status].join('|')
    if (!groups.has(key))
      groups.set(key, { name, code: r.gwcode, status: r.status, years: [] })
    groups.get(key).years.push(year)
  }
}
const content = JSON.stringify(
  Array.from(groups.values()).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  ),
)
const path = 'src/data/catalog.json'
if (process.argv.includes('--check')) {
  if (content !== readFileSync(path, 'utf8'))
    throw Error('Regenerate the historical search index')
} else writeFileSync(path, content)
