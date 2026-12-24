// The longer texts of the reading pages: one small file for each civilization
// and each event, made from research/reading.
// Usage: node scripts/reading.mjs [--check]
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { profiles } from '../src/library/records.ts'
const check = process.argv.includes('--check'),
  moments = JSON.parse(readFileSync('src/time/moments.json')),
  faults = [],
  files = new Map()
function read(file, ids, keys, prefix, least) {
  const seen = new Set()
  for (const block of readFileSync(file, 'utf8').split(/^@/m).slice(1)) {
    const [id, ...lines] = block.trim().split('\n'),
      out = {},
      fault = (t) => faults.push(`${file} ${id}: ${t}`)
    if (!ids.has(id) || seen.has(id)) fault('unknown or told twice')
    seen.add(id)
    for (const line of lines) {
      if (line.startsWith('- ')) {
        ;(out.short ??= []).push(line.slice(2))
        continue
      }
      const [, key, text] = /^(\w+)\| (.+)$/.exec(line) ?? []
      if (!key) fault('cannot read: ' + line.slice(0, 40))
      else if (key === 'wiki')
        out.refs = text.split(' ').map((slug) => {
          if (/[\s<>"]/.test(slug)) fault('odd address ' + slug)
          return 'https://en.wikipedia.org/wiki/' + slug
        })
      else out[key] = out[key] ? out[key] + '\n' + text : text
    }
    for (const k of [...keys, 'know', 'refs']) if (!out[k]) fault('no ' + k)
    if (prefix === '' && out.short?.length !== 3) fault('needs three lines')
    const texts = [...(out.short ?? []), ...keys.map((k) => out[k]), out.know]
    if (texts.join(' ').split(/\s+/).length < least) fault('too short')
    for (const t of texts) {
      if (/ {2}|[<>"']|--/.test(t ?? '')) fault('odd signs: ' + t)
      // A year before 1000 must say its era. The site adds it to later ones.
      for (const m of (t ?? '').matchAll(
        /\b(?:in|around|since|until|by|before|after|from|between|about) (\d{1,3})(?! ?(?:BCE|CE)|[,.]?\d| (?:to|and|or) \d+ B?CE|[%\w-]| (?!(?:the|he|she|it|a|and|to|when)\b)\w)/gi,
      ))
        fault('no era: ' + t.slice(m.index, m.index + 50))
    }
    files.set(
      `${prefix}${id}.json`,
      JSON.stringify(out).replaceAll(' (Pbuh)', '\u00a0(Pbuh)'),
    )
  }
  for (const id of ids) if (!seen.has(id)) faults.push(`${file}: no ${id}`)
}
read(
  'research/reading/people.txt',
  new Set(profiles.map((p) => p.id)),
  ['rule', 'life', 'mind', 'end'],
  '',
  200,
)
read(
  'research/reading/events.txt',
  new Set(moments.map((m) => m.id)),
  ['before', 'how', 'after'],
  'at-',
  130,
)
const dir = 'public/read'
if (!check) mkdirSync(dir, { recursive: true })
for (const f of existsSync(dir) ? readdirSync(dir) : [])
  if (!files.has(f))
    if (check) faults.push('left over: ' + f)
    else rmSync(`${dir}/${f}`)
for (const [f, text] of files)
  if (!check) writeFileSync(`${dir}/${f}`, text)
  else if (
    !existsSync(`${dir}/${f}`) ||
    readFileSync(`${dir}/${f}`, 'utf8') !== text
  )
    faults.push('out of date: ' + f)
if (faults.length) {
  console.error(faults.join('\n'))
  process.exit(1)
}
console.log(
  `${files.size} longer texts ${check ? 'are up to date' : 'written'}`,
)
