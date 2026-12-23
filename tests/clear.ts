// Runs in the page: which words and pictures of the front page touch each other.
export function touching() {
  // What is really drawn, not the box around it.
  const ink = (e: Element) => {
      if (e.matches('img, .numeral')) return e.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(e)
      return range.getBoundingClientRect()
    },
    seen = (e: Element) =>
      e.getClientRects().length > 0 &&
      getComputedStyle(e).visibility !== 'hidden' &&
      getComputedStyle(e).opacity !== '0',
    // The name of the atlas stands behind the Earth, as a poster has it. The
    // years on the globe come round its edge and may touch each other there.
    parts = [
      ...document.querySelectorAll(
        '.top a, .top button, .numeral.corner, .numeral .survey, .flag a, .around .gist, .around b, .around a > span, .around .text, .relic img, .relic b, .relic small, .relic .beads button, .tools > button, .river .keys button, .bed, .stop.now b, .eras button > span, .lead p, .lead .solid, .years li.there a',
      ),
    ]
      .filter(seen)
      .map((e) => ({
        e,
        r: ink(e),
        of: e.textContent || e.ariaLabel || 'picture',
      })),
    out = new Set<string>()
  parts.forEach((a, i) => {
    const round = a.e.matches('.years a')
    if (
      !round &&
      (a.r.left < -1 ||
        a.r.right > innerWidth + 1 ||
        a.r.top < -1 ||
        a.r.bottom > innerHeight + 1)
    )
      out.add(a.of + ' leaves the window')
    for (const b of parts.slice(i + 1))
      if (
        !(round && b.e.matches('.years a')) &&
        !a.e.contains(b.e) &&
        !b.e.contains(a.e) &&
        a.r.left < b.r.right - 1 &&
        b.r.left < a.r.right - 1 &&
        a.r.top < b.r.bottom - 1 &&
        b.r.top < a.r.bottom - 1
      )
        out.add(a.of + ' on ' + b.of)
  })
  return [...out]
}
