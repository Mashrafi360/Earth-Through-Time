import { inEra, told } from '../dates'

export type Variant = { file: string; w: number; h: number }
export type Work = {
  id: string
  entity: string
  era: string
  region: string
  category: number
  title: string
  original?: string
  kind: string
  caption: string
  location: string
  date: string
  depicted: string
  event?: number
  source: string
  terms: string
  credit?: string
  // Where the facts about the object were checked, if not in its own record.
  facts?: [name: string, link: string]
  creator: string
  provider: string
  license: string
  note: string
  alt: string
  variants: Variant[]
}
// Museums type their titles in many ways. The atlas shows one: curly quotes, and
// a dash between two dates. The records keep what the museum printed.
export const neat = (text: string) =>
  told(
    text
      .replace(/(^|[\s([])"/g, '$1“')
      .replace(/"/g, '”')
      .replace(/(^|[\s([“])'/g, '$1‘')
      .replace(/'/g, '’')
      .replace(/(\d(?:st|nd|rd|th)|\(\d{3,4})-(?=\d)/g, '$1–'),
  )
let inventory: Promise<Work[]> | undefined
export function load() {
  return (inventory ??= fetch('/visual/index.bin')
    .then(async (r) => {
      if (!r.ok || !r.body) throw Error()
      const rows = await new Response(
        r.body.pipeThrough(new DecompressionStream('gzip')),
      ).json()
      if (
        !Array.isArray(rows) ||
        !rows.length ||
        rows.some((w) => !w.variants?.length)
      )
        throw Error()
      return rows.map((w) => ({
        ...w,
        title: neat(w.title),
        // Museums often begin a list of materials with a small letter.
        caption: neat(w.caption[0].toUpperCase() + w.caption.slice(1)),
        location: neat(w.location),
        alt: neat(w.alt),
        date: inEra(w.date),
        depicted: w.depicted && inEra(w.depicted),
      }))
    })
    .catch((e) => {
      inventory = undefined
      throw e
    }))
}
