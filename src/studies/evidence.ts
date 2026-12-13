import type { DateMark } from '../library/schema'
import type { Status } from '../data/history'
export type EvidenceKind =
  | 'measurement'
  | 'estimate'
  | 'reconstruction'
  | 'range'
  | 'disputed'
  | 'missing'
  | 'projection'
  | 'mixed series'
export interface EvidenceRecord {
  id: string
  entity?: string
  scope: string
  categories: number[]
  subcategory: string
  period: { start: DateMark; end: DateMark | null }
  sources: string[]
  status: Status
  reviewed: string
  uncertainty?: string
  people?: string[]
  events?: string[]
  media?: string[]
  cities?: string[]
}
export interface Observation {
  metric: string
  geography: string
  year: number
  kind: EvidenceKind
  value: string | null
  interval?: { lower: string; upper: string; meaning: string }
  method?: string
  version: string
}
export function kindOf(id: string): EvidenceKind {
  if (['OWID.CO2', 'HIST.POP', 'MPD.PC'].includes(id)) return 'reconstruction'
  if (['SP.POP.TOTL', 'SL.UEM.TOTL.ZS'].includes(id)) return 'estimate'
  return 'mixed series'
}
