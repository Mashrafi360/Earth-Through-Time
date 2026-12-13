export const categories = [
  'Political geography and governance',
  'Population and demographics',
  'Economy and wealth',
  'Trade and global connectivity',
  'Cities and urban development',
  'Infrastructure and megaprojects',
  'Science and technology',
  'Wars, diplomacy and geopolitics',
  'Culture, religion and society',
  'Everyday human life',
  'Health, education and human development',
  'Environment and climate',
  'Energy and natural resources',
  'Agriculture and food',
  'Important people and historical events',
] as const
type Category = (typeof categories)[number]
export type Status =
  | 'verified'
  | 'partial'
  | 'estimated'
  | 'disputed'
  | 'not applicable'
  | 'unavailable'
  | 'unresearched'
  | 'planned'
export type Period = {
  start: number
  end: number
  precision: 'exact' | 'approximate' | 'uncertain'
  note?: string
}
export type Source = {
  id: string
  url: string
  license: string
  version?: string
  method: string
  limitations: string
}
type Subject =
  | 'region'
  | 'country'
  | 'empire'
  | 'civilization'
  | 'city'
  | 'settlement'
  | 'event'
  | 'person'
  | 'infrastructure'
  | 'route'
  | 'technology'
  | 'culture'
type Content =
  | {
      kind: Subject
      names: { name: string; valid: Period; language?: string }[]
    }
  | {
      kind: 'boundary' | 'snapshot'
      geometryUri: string
      accuracy: string
      claims: string[]
    }
  | {
      kind: 'indicator'
      series: string
      value: number
      unit: string
      method: string
    }
  | {
      kind: 'media'
      uri: string
      medium: string
      authenticity: string
      credit: string
      license: string
      alt: string
    }
export type RecordEntry = {
  id: string
  entity: string
  category: Category
  scope: string
  period: Period
  context: string
  citations: { source: string; locator: string }[]
  confidence: 'high' | 'medium' | 'low' | 'unreviewed'
  related: { id: string; relation: string; valid?: Period }[]
  content: Content
}
export type Coverage = {
  entity: string
  period: Period
  category: Category
  status: Status
  records: string[]
  notes: string
  needsVisual?: boolean
}
export type Collection = {
  sources: Source[]
  records: RecordEntry[]
  coverage: Coverage[]
}
export interface Adapter {
  load(signal: AbortSignal): Promise<Collection>
}
export const historyData: Collection = {
  sources: [],
  records: [],
  coverage: [],
}
