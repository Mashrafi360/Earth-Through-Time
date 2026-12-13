import { historyData } from '../src/data/history.ts'
import { audit } from '../src/data/audit.ts'
import { collect, entry, validate, years } from '../src/data/political.ts'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const data = structuredClone(historyData)
for (const year of years) {
  const m = entry(year)
  const file = readFileSync('public/history/' + m.file)
  if (createHash('sha256').update(file).digest('hex') !== m.hash)
    throw Error('Digest mismatch')
  const snapshot = validate(JSON.parse(gunzipSync(file)), year)
  const collection = collect(snapshot)
  data.sources = collection.sources
  data.records.push(...collection.records)
  data.coverage.push(...collection.coverage)
}
const report = audit(data)
if (!process.argv.includes('--full')) delete report.matrix
console.log(JSON.stringify(report, null, 2))
if (report.issues.length) process.exitCode = 1
