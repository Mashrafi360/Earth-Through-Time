export type Section = 'Map' | 'Library' | 'Stories' | 'Compare' | 'Data'

const pages: Record<string, Section> = {
  library: 'Library',
  profile: 'Library',
  archive: 'Library',
  discover: 'Stories',
  compare: 'Compare',
  study: 'Data',
}
/** Name the section that owns an address, including links to single entries. */
export function sectionOf(hash: string): Section {
  return pages[hash.match(/^#\/(\w+)/)?.[1] ?? ''] ?? 'Map'
}
