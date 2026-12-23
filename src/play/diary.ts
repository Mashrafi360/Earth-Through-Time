// How the reader did on the last day they played, kept in this browser only.
export type Page = {
  day: number
  // What they chose, question by question.
  picks: number[]
  // How many days in a row they have finished.
  row: number
}
const KEY = 'ett-daily'
const LENGTH = 5
export function page(day: number): Page {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Page | null
    if (
      p &&
      Number.isInteger(p.day) &&
      Array.isArray(p.picks) &&
      p.picks.every((n) => Number.isInteger(n) && n >= 0 && n < 4)
    ) {
      const row = Number.isInteger(p.row) ? p.row : 0
      if (p.day === day) return { ...p, row }
      // Yesterday's round keeps the row going, if it was finished.
      if (p.day === day - 1 && p.picks.length === LENGTH)
        return { day, picks: [], row }
    }
  } catch {
    // Nothing readable is the same as nothing played.
  }
  return { day, picks: [], row: 0 }
}
export function write(p: Page) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // Private windows may refuse. The round still counts for this visit.
  }
}
