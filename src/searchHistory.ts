import groups from './data/catalog.json'
import { statuses } from './data/political'
const aliases: Record<string, string> = {
  'Soviet Union': 'USSR Union of Soviet Socialist Republics',
  'United States of America': 'USA United States',
  'United Kingdom': 'UK Great Britain',
  'German Democratic Republic': 'East Germany GDR',
  'German Federal Republic': 'West Germany FRG',
  'Ottoman Empire': 'Ottoman state',
  'German Empire': 'Imperial Germany',
  'Democratic Republic of the Congo': 'DRC',
  'Austria-Hungary': 'Austro Hungarian Empire',
  Ceylon: 'Sri Lanka',
  Siam: 'Thailand',
  'Gold Coast': 'Ghana',
}
const norm = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[-,().]/g, ' ')
let names: string[] | undefined
export function findHistory(query: string) {
  if (!query.trim()) return []
  const terms = norm(query.trim()).split(/\s+/)
  const index = (names ??= groups.map((g) =>
    norm(
      [
        g.name,
        aliases[g.name],
        statuses[g.status as keyof typeof statuses],
      ].join(' '),
    ),
  ))
  return groups.filter((_, i) => terms.every((t) => index[i].includes(t)))
}
