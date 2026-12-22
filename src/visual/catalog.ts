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
      return rows
    })
    .catch((e) => {
      inventory = undefined
      throw e
    }))
}
