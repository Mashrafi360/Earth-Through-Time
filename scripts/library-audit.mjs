import assert from 'node:assert/strict'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { categories } from '../src/data/history.ts'
import { audit } from '../src/data/audit.ts'
import {
  compatiblePeriod,
  entityTypes,
  validYear,
} from '../src/library/schema.ts'
const json = (p) => JSON.parse(readFileSync(p, 'utf8'))
const profiles = json('src/library/profiles.json'),
  refs = json('research/references.json'),
  cities = json('public/library/cities.json'),
  links = json('research/relationships.json'),
  groups = json('src/data/catalog.json'),
  units = json('src/library/units.json')
const visuals = new Set(json('public/visual/index.json').map((x) => x.entity))
const records = [],
  coverage = [],
  sources = Object.entries(refs).map(([id, url]) => ({
    id,
    url,
    license: 'Citation only. Original text excluded.',
  }))
const unique = (a) =>
  assert.equal(new Set(a).size, a.length, 'Duplicate ' + a[0])
function date(d) {
  assert(validYear(d))
  return d.year
}
function cited(a) {
  assert(a.length && a.every((s) => refs[s]?.startsWith('https://')))
}
function point([x, y]) {
  assert(
    Number.isFinite(x) &&
      Number.isFinite(y) &&
      Math.abs(x) <= 180 &&
      Math.abs(y) <= 90,
  )
}
const countBy = (a) =>
  Object.fromEntries(
    Object.entries(Object.groupBy(a, (x) => x)).map(([k, v]) => [k, v.length]),
  )
const historical = json('src/data/manifest.json'),
  packs = json('src/library/maps.json')
const gw = new Map()
for (const m of historical) {
  const rows = JSON.parse(
    gunzipSync(readFileSync('public/history/' + m.file)),
  ).rows
  gw.set(m.year, new Map(rows.map((r) => [r.gwcode, r])))
}
for (const m of packs) {
  const file = readFileSync('public/maps/' + m.file)
  assert.equal(createHash('sha256').update(file).digest('hex'), m.hash)
  const data = JSON.parse(gunzipSync(file))
  const index = units.filter((a) => a[0] === m.id)
  assert.equal(data.id, m.id)
  assert.equal(data.source, m.source)
  assert.equal(data.rows.length, m.count)
  assert.equal(index.length, m.count)
  unique(data.rows.map((x) => x.key))
  for (const [i, r] of data.rows.entries()) {
    assert.deepEqual(index[i], [
      m.id,
      r.key,
      r.label,
      r.type,
      r.region,
      r.alternate,
    ])
    assert(r.area > 0 && r.polygons.length && typeof r.uncertain === 'boolean')
    if (r.period) {
      const y = Number(m.id.replace(/^[^-]+-/, ''))
      assert(r.period[0] <= y && y <= r.period[1])
    }
    point(r.center)
    for (const poly of r.polygons) {
      assert(poly.length)
      for (const ring of poly) {
        assert(ring.length >= 4)
        assert.deepEqual(ring[0], ring.at(-1))
        ring.forEach((p, i) => {
          point(p)
          if (i) assert(Math.abs(p[0] - ring[i - 1][0]) <= 180)
        })
      }
    }
  }
}
const crosswalk = {
  TUR: 'turkey',
  RUS: 'russia',
  IND: 'india',
  PAK: 'pakistan',
  BGD: 'bangladesh',
  GHA: 'ghana',
  CHN: 'chinese',
  JPN: 'japan',
  AUS: 'australia',
  USA: 'usa',
  MEX: 'mexico',
}
const verifiedGW = {
  640: ['ottoman', 'turkey'],
  365: ['russian', 'soviet', 'russia'],
  300: ['dual'],
  255: ['german'],
  710: ['qing', 'chinese'],
  740: ['japan'],
  900: ['australia'],
  2: ['usa'],
  70: ['mexico'],
  750: ['india'],
  770: ['pakistan'],
  771: ['bangladesh'],
  452: ['ghana'],
}
unique(profiles.map((p) => p.id))
unique(profiles.flatMap((p) => p.maps.map(String)))
const byId = new Map(profiles.map((p) => [p.id, p]))
const inventory = [],
  cityIndex = json('src/library/cities.json')
let events = 0
for (const summary of profiles) {
  const p = json('public/library/' + summary.id + '.json')
  for (const k in summary) assert.deepEqual(p[k], summary[k])
  assert(/^[a-z][a-z-]+$/.test(p.id) && p.name && p.aliases.every(Boolean))
  assert(entityTypes.includes(p.type))
  const start = date(p.start),
    end = p.end ? date(p.end) : Number(p.reviewed.slice(0, 4))
  assert(
    start <= end &&
      p.reviewed &&
      p.extent &&
      p.government &&
      p.places &&
      p.overview &&
      p.development &&
      p.legacy &&
      p.origins,
  )
  cited(p.refs)
  for (const s in p.sources) assert.equal(refs[s], p.sources[s])
  for (const n of [...p.names, ...(p.governments ?? [])]) {
    assert(n.name && compatiblePeriod(start, end, n))
    cited(n.refs)
  }
  assert(p.events.length >= 2)
  let last = start
  unique(p.events.map((e) => e.title))
  for (const e of p.events) {
    const y = date(e.date)
    assert(y >= last && y <= end && e.title && e.text)
    last = y
    cited(e.refs)
    assert(e.refs.every((s) => p.sources[s]))
    events++
  }
  for (const [idx, [y, c]] of p.maps.entries()) {
    const m = p.geography[idx]
    if (m.provider === 'clio') {
      const key = units[c - 20000]
      assert(
        y >= start &&
          y <= end &&
          m.date === y &&
          key[0] === 'clio-' + y &&
          m.key === key[1] &&
          json('research/clio-links.json')[key[2]] === p.id,
      )
    } else if (m.provider === 'awmc') {
      assert(
        p.id === 'rome' &&
          [117, 200].includes(y) &&
          m.date === y &&
          units[c - 20000][0] === 'awmc-' + y &&
          units[c - 20000][1] === m.key,
      )
    } else if (y) {
      assert(
        y >= start &&
          y <= end &&
          gw.get(y)?.has(c) &&
          verifiedGW[c].includes(p.id) &&
          m.date === y &&
          m.key === String(c),
      )
    } else
      assert(
        p.type === 'Modern country' &&
          !p.end &&
          crosswalk[units[c - 20000][1]] === p.id &&
          m.key === units[c - 20000][1],
      )
  }
  for (const c of p.capitals) {
    assert(
      cities[c.city].some(
        (o) =>
          o.name === c.name &&
          o.year === c.year &&
          o.entity === p.id &&
          o.capital &&
          o.source === c.source,
      ),
    )
    assert(c.year ? c.year >= start && c.year <= end : !p.end)
  }
  assert.deepEqual(
    p.links,
    links.filter((l) => [l.a, l.b].includes(p.id)),
  )
  if (p.image) {
    const m = p.image
    assert(
      m.title &&
        m.kind &&
        m.objectDate &&
        m.medium &&
        m.creditLine &&
        m.objectURL.startsWith('https://www.metmuseum.org/') &&
        m.license === 'CC0' &&
        existsSync('public/library/' + m.file),
    )
  }
  const period = {
    start,
    end,
    precision:
      p.start.precision === 'approximate' || p.end?.precision === 'approximate'
        ? 'approximate'
        : 'exact',
  }
  const statuses = categories.map((_, i) =>
    [0, 4, 14].includes(i) ? 'partial' : 'unresearched',
  )
  for (const [i, category] of categories.entries()) {
    const id = p.id + '/' + i
    if (statuses[i] === 'partial')
      records.push({
        id,
        category,
        entity: p.id,
        period,
        scope: p.extent,
        context: p.overview,
        citations: p.refs.map((source) => ({ source, locator: p.name })),
        confidence: 'medium',
        related: p.links.map((l) => ({
          id: (l.a === p.id ? l.b : l.a) + '/' + i,
          relation: l.type,
        })),
        content: {
          kind:
            i === 14
              ? 'event'
              : i === 4
                ? 'city'
                : p.type === 'Civilization'
                  ? 'civilization'
                  : p.type === 'Empire'
                    ? 'empire'
                    : 'country',
          names: [{ name: p.name, valid: period }],
        },
      })
    coverage.push({
      entity: p.id,
      category,
      period,
      status: statuses[i],
      records: statuses[i] === 'partial' ? [id] : [],
      notes: 'Editorial scope only',
    })
  }
  inventory.push({
    id: p.id,
    kind: 'substantive',
    identity: 'partial',
    profile: 'partial',
    boundaries: p.maps.length ? 'partial' : 'unavailable',
    extent: 'partial',
    cityContext: 'partial',
    capitalObservations: p.capitals.length ? 'partial' : 'unresearched',
    government: 'partial',
    eventCoverage: 'partial',
    relationshipCoverage: p.links.length ? 'partial' : 'unresearched',
    geography: p.maps.length ? 'partial' : 'unavailable',
    sourceCoverage: 'partial',
    events: p.events.length,
    relationships: p.links.length,
    media: p.image || visuals.has(p.id) ? 'partial' : 'unresearched',
    sources: p.refs.length,
    statuses,
  })
}
const legacy = audit({ sources, records, coverage })
assert.deepEqual(legacy.issues, [])
unique(links.map((x) => [x.a, x.b, x.type].join('/')))
for (const l of links) {
  assert(
    l.a !== l.b &&
      byId.has(l.a) &&
      byId.has(l.b) &&
      l.type &&
      l.text &&
      date(l.start) <= date(l.end),
  )
  cited(l.refs)
  for (const id of [l.a, l.b]) {
    const p = byId.get(id)
    assert(p.start.year <= l.end.year && (!p.end || p.end.year >= l.start.year))
  }
}
for (const [id, obs] of Object.entries(cities)) {
  assert(id && obs.length)
  unique(obs.map((x) => x.year))
  for (const x of obs) {
    point(x.point)
    assert(x.name && x.raw && typeof x.capital === 'boolean' && x.note)
    assert(
      cityIndex.some(
        ([k, n, dates]) => k === id && n === x.name && dates.includes(x.year),
      ),
    )
    if (x.entity) {
      const p = byId.get(x.entity)
      assert(
        p &&
          (x.year
            ? x.year >= p.start.year && (!p.end || x.year <= p.end.year)
            : !p.end),
      )
    }
    if (x.source === 'gw') {
      const r = [...gw.get(x.year).values()].find(
        (r) => x.note === 'GW record ' + r.fid,
      )
      assert(
        r &&
          r.capname === x.raw &&
          r.caplong === x.point[0] &&
          r.caplat === x.point[1],
      )
      assert(
        x.name === x.raw.split(' (')[0] ||
          (r.gwcode === 2 && x.name === 'Washington, D.C.') ||
          (r.gwcode === 640 && x.year <= 1914 && x.name === 'Constantinople'),
      )
      if (x.entity)
        assert(
          byId
            .get(x.entity)
            .maps.some(([y, c]) => x.year === y && r.gwcode === c),
        )
    } else if (x.source === 'site') {
      const anchor = json('src/discover/stops.json').find(
        (s) => s.ref === x.locator,
      )
      assert(
        anchor &&
          anchor.relatedSource === x.credit &&
          x.credit.startsWith('https://whc.unesco.org/') &&
          x.entity &&
          !x.capital,
      )
      assert.deepEqual(anchor.point, x.point)
    } else if (x.source === 'market')
      assert(
        [1000, 1200, 1500].includes(x.year) && x.credit.startsWith('https://'),
      )
    else if (x.source === 'ne') assert.equal(x.year, 0)
    else
      assert(
        [100, 500, 1200].includes(x.year) &&
          x.credit &&
          x.source.startsWith('https://pleiades.stoa.org/places/'),
      )
  }
}
const basic = groups.length + units.length
const mapped = new Set(profiles.flatMap((p) => p.maps.map(String)))
const datedUnits = groups.flatMap((g) => g.years.map((y) => [y, g.code]))
const linkedIndex =
  groups.filter((g) => g.years.some((y) => mapped.has(String([y, g.code]))))
    .length +
  units.filter((u, i) =>
    mapped.has(
      String([u[0] === 'modern' ? 0 : +u[0].replace(/^[^-]+-/, ''), 20000 + i]),
    ),
  ).length
const cityInventory = Object.entries(cities).map(([id, obs]) => ({
  id,
  names: [...new Set(obs.map((x) => x.name))],
  observations: obs.length,
  historical: obs.some((x) => x.year !== 0),
  location: 'estimated',
  dates: 'partial',
  capital: obs.some((x) => x.capital) ? 'partial' : 'unresearched',
  links: [...new Set(obs.map((x) => x.entity).filter(Boolean))],
  providers: [...new Set(obs.map((x) => x.source))],
}))
for (const [id, name, dates, capital] of cityIndex) {
  const matching = cities[id].filter((o) => o.name === name)
  assert.deepEqual(
    matching.map((o) => o.year),
    dates,
  )
  assert.equal(
    capital,
    matching.some((o) => o.capital),
  )
}
const cityYears = [
  ...new Set(
    Object.values(cities)
      .flat()
      .map((x) => x.year)
      .filter(Boolean),
  ),
].sort((a, b) => a - b)

const summary = {
  profiles: profiles.length,
  historicalCities: cityInventory.filter((c) => c.historical).length,
  basicIndexEntries: basic - linkedIndex,
  basicHistoricalObservations:
    datedUnits.filter((pair) => !mapped.has(String(pair))).length +
    units.filter(
      (u, i) =>
        u[0] !== 'modern' &&
        !mapped.has(String([+u[0].replace(/^[^-]+-/, ''), 20000 + i])),
    ).length,
  basicModernRecords: units.filter(
    (u, i) => u[0] === 'modern' && !mapped.has(String([0, 20000 + i])),
  ).length,
  snapshots: historical.length + packs.length - 1,
  cityYears,
  earliestPoint: cityYears[0],
  earliestBoundary: -3000,
  latestHistoricalBoundary: historical.at(-1).year,
  modernEdition: 'Natural Earth 5.1.1',
  unresolved: [
    'Label normalization and continuity outside curated crosswalks',
    'Approximate founding and dissolution conventions',
    'Unadjudicated sovereignty and colonial labels',
    'Sparse point observations and incomplete capital sequences',
  ],
  historicalProfiles: profiles.filter((p) => p.end).length,
  modernProfiles: profiles.filter((p) => !p.end).length,
  profilesWithMaps: profiles.filter((p) => p.maps.length).length,
  profileRegions: countBy(profiles.map((p) => p.region)),
  profileEras: countBy(profiles.map((p) => p.era)),
  events,
  relationships: links.length,
  cities: Object.keys(cities).length,
  observations: Object.values(cities).flat().length,
  capitalObservations: Object.values(cities)
    .flat()
    .filter((x) => x.capital).length,
  art: inventory.filter((x) => x.media === 'partial').length,
  modernTypes: countBy(units.filter((u) => u[0] === 'modern').map((u) => u[3])),
  mapIndexEntries: basic,
  gwGroups: groups.length,
  regionalRecords: units.filter((u) => u[0] !== 'modern').length,
  historicalFeatures:
    historical.reduce((n, m) => n + m.count, 0) +
    units.filter((u) => u[0] !== 'modern').length,
  politicalDates: [
    ...packs
      .slice(1)
      .map(
        (m) =>
          +m.id.slice(
            m.source === 'europe' || m.id.startsWith('europe-') ? 7 : 5,
          ),
      ),
    ...gw.keys(),
  ].sort((a, b) => a - b),
  pre1886: packs.length - 1,
  missingReferences: legacy.issues,
  missingVisuals: inventory
    .filter((x) => x.media === 'unresearched')
    .map((x) => x.id),
}
console.log(summary)
const report =
  JSON.stringify(
    {
      summary,
      categories,
      inventory,
      cityInventory,
      limitations: [
        'Map index entries include recurring names and linked entities. Unique political identity count outside profiles is unresolved.',
        'Only reviewed dates are selectable. Country identity and regional gaps require continuing editorial review. See SOURCES.md and LIBRARY.md.',
      ],
    },
    null,
    2,
  ) + '\n'
if (process.argv.includes('--write'))
  writeFileSync('research/coverage.json', report)
else
  assert.equal(
    readFileSync('research/coverage.json', 'utf8'),
    report,
    'Coverage drift',
  )
