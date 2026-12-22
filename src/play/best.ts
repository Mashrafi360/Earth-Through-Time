// The best result in each game, kept in this browser only.
export type Game = 'where' | 'year' | 'order' | 'size'
const KEY = 'ett-best'
function read(): Partial<Record<Game, number>> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}
export const best = (game: Game) => {
  const n = read()[game]
  return typeof n === 'number' && n > 0 ? n : undefined
}
// Store a result if it beats the last one. Says whether it did.
export function keep(game: Game, score: number) {
  if (score <= (best(game) ?? 0)) return false
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [game]: score }))
  } catch {
    // Private windows may refuse. The game still counts for this visit.
  }
  return true
}
export function shuffle<T>(list: readonly T[]) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
