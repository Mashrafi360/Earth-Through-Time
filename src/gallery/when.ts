// A position in time for ordering works. It is the earliest year the catalogue
// entry supports. The entry itself is always what the reader sees.
export function when(text: string): number | undefined {
  if (/^(undated|photograph undated|photo date uncertain)/i.test(text)) return
  const part = /\b(early|mid|late)\b/i.exec(text)?.[1].toLowerCase(),
    shift = part === 'late' ? 70 : part === 'mid' ? 40 : 0,
    before = /BCE/.test(text),
    age =
      /(\d{1,2})(?:st|nd|rd|th)(?:[-–— ]+(?:early |mid |late )?\d+(?:st|nd|rd|th))?[- ]century/i.exec(
        text,
      )
  if (age)
    // Centuries before the common era count down, so the first year is the largest.
    return before
      ? -(Number(age[1]) * 100 - shift)
      : (Number(age[1]) - 1) * 100 + (shift || 1)
  const n = /\d{1,4}/.exec(text)
  if (!n) return
  const year = Number(n[0]),
    span =
      /^\d0?0s/.test(text.slice(n.index)) ||
      /^\d{1,2}00s/.test(text.slice(n.index))
  if (before) return span ? -(year + 99 - shift) : -year
  return span
    ? year + (shift || 1)
    : year + (part && /^\d+0s/.test(text.slice(n.index)) ? shift / 10 : 0)
}
