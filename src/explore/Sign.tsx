import { Outline } from '../app/Outline'
import { entity } from '../library/records'
import type { Work } from '../visual/catalog'
import { pictures, src } from '../world/art'

// These lay so far apart that their outlines shrink to specks in a small frame.
const scattered: Record<string, string> = {
  greece: 'met-248902',
  britain: 'oi-5d2877fbd6840887',
  spain: 'cma-139402',
  napoleon: 'si-f7e6d9415abe',
}
// A society by its largest mapped outline. Where that says nothing, or where
// none was ever mapped, a picture of what they left stands in.
export function Sign({ id, works }: { id: string; works?: Work[] }) {
  const w = scattered[id]
    ? works?.find((o) => o.id === scattered[id])
    : entity(id)?.maps.length
      ? undefined
      : pictures(works, id)[0]
  return w ? (
    <img src={src(w, 360)} alt="" loading="lazy" decoding="async" />
  ) : (
    <Outline id={id} />
  )
}
