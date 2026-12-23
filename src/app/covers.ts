// What stands over the planet on this page. Names keep out from under it.
const BARS =
    '.top, .river, .sill, .panel, .floor, .modes, .measure.close > header, .story .telling, .city, .question',
  LOOSE =
    '.tools, .measure.close > header, .when, .changes, .cut span, .around, .relic, .flag a, .hint, .numeral.corner, .lead h1, .lead .solid, .reel, .story .title > div, .trip header > *, .trip .frame, .trip article > *'
// The title card in Measures has a rim of paper around it.
const edge = (e: Element) => {
  const { left, top, right, bottom, width, height } = e.getBoundingClientRect(),
    rim = e.tagName === 'HEADER' && e.parentElement?.id === 'main' ? 14 : 0
  return {
    left: left - rim,
    top: top - rim,
    right: right + rim,
    bottom: bottom + rim,
    width: width && width + 2 * rim,
    height: height + 2 * rim,
  }
}
type Four = [number, number, number, number]
export function covers(): { room: Four; loose: Four[] } {
  const w = innerWidth,
    h = innerHeight,
    room: Four = [0, 0, w, h],
    seen = (e: Element) =>
      +getComputedStyle(e).opacity > 0.5 &&
      getComputedStyle(e).visibility !== 'hidden'
  for (const e of document.querySelectorAll(BARS)) {
    const r = edge(e)
    if (!r.width || r.bottom <= 0 || r.top >= h * 0.95 || !seen(e)) continue
    if (r.width > w * 0.85) {
      if (r.bottom < h / 2) room[1] = Math.max(room[1], r.bottom)
      else if (r.top > h * 0.2) room[3] = Math.min(room[3], r.top)
    } else if (r.top < h * 0.5 && r.height > h * 0.3) {
      // In small windows a panel takes more than half of the page.
      if (r.right > w * 0.9 && r.left > w * 0.3)
        room[2] = Math.min(room[2], r.left)
      else if (r.right < w * 0.7) room[0] = Math.max(room[0], r.right)
    }
  }
  const loose: Four[] = []
  for (const e of document.querySelectorAll(LOOSE)) {
    const r = edge(e)
    if (r.width && seen(e)) loose.push([r.left, r.top, r.right, r.bottom])
  }
  return { room, loose }
}
