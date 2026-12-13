import { categories, type Collection, type Period } from './history.ts'
function valid(p: Period) {
  return (
    [p.start, p.end].every((n) => Number.isInteger(n) && n !== 0) &&
    p.start <= p.end
  )
}
export function audit({ sources, records, coverage }: Collection) {
  const issues: string[] = []
  const units = new Map<string, string>()
  const byId = new Map(records.map((r) => [r.id, r]))
  if (byId.size !== records.length) issues.push('Duplicate record IDs')
  for (const r of records) {
    const note = (msg: string) => issues.push(r.id + ': ' + msg)
    if (!valid(r.period)) note('inconsistent dates')
    if (!r.scope.trim()) note('missing geography')
    if (
      !r.citations.length ||
      r.citations.some(
        (c) => !sources.some((s) => s.id === c.source && s.license && s.url),
      )
    )
      note('missing source or license')
    if (r.confidence === 'unreviewed') note('unverified record')
    const c = r.content
    if (c.kind === 'indicator') {
      if (!c.unit || (units.has(c.series) && units.get(c.series) !== c.unit))
        note('incompatible units')
      units.set(c.series, c.unit)
    }
    if (c.kind === 'media' && !c.uri) note('missing visual')
    if (r.related.some((link) => !byId.has(link.id)))
      note('unresolved relationship')
  }
  const matrix = coverage.map((cell) => {
    const label = [
      cell.entity,
      cell.period.start,
      cell.period.end,
      cell.category,
    ].join(' / ')
    const entries = cell.records.map((id) => byId.get(id))
    if (!valid(cell.period)) issues.push(label + ' inconsistent dates')
    if (
      entries.some(
        (r) =>
          !r ||
          r.entity !== cell.entity ||
          r.category !== cell.category ||
          r.period.start > cell.period.end ||
          r.period.end < cell.period.start,
      )
    )
      issues.push(label + ' inconsistent evidence')
    if (
      cell.status === 'verified' &&
      (!entries.length ||
        entries.some(
          (r) => !r || r.confidence === 'unreviewed' || !r.citations.length,
        ))
    )
      issues.push(label + ' unsupported verification')
    if (
      cell.needsVisual &&
      !entries.some((r) => r?.content.kind === 'media' && r.content.uri)
    )
      issues.push(label + ' missing visual')
    return { label, status: cell.status, notes: cell.notes }
  })
  return {
    historicalRecords: records.length,
    snapshots: records
      .filter((r) => r.content.kind === 'snapshot')
      .map((r) => r.period),
    entities: [...new Set(records.map((r) => r.entity))],
    categoriesWithoutEvidence: categories.filter(
      (c) => !records.some((r) => r.category === c),
    ),
    matrix,
    issues,
  }
}
