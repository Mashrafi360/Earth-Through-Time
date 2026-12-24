import rows from './stops.json' with { type: 'json' }
import { inEra, told } from '../dates.ts'
export const stops = rows.map((s) => ({
  ...s,
  date: inEra(s.date),
  text: told(s.text),
}))
export type Stop = (typeof stops)[number]
export const era = (s: Stop) =>
  s.year < 500
    ? 'Ancient'
    : s.year < 1500
      ? 'Medieval'
      : s.year < 1800
        ? 'Early modern'
        : s.year < 1945
          ? 'Industrial'
          : 'Modern'
export const get = (id: string) => stops.find((s) => s.id === id)
function path(id: string, title: string, description: string, keys: string) {
  return { id, title, description, ids: keys.split(' ') }
}
export const journeys = [
  path(
    'wonders',
    'Wonders of the world',
    'Eight places that people cross the planet to see, and who built them.',
    'giza terrace ramparts gard angkor ridge marble iron',
  ),
  path(
    'worship',
    'Places of worship',
    'A great dome, a spiral tower, a terraced mountain and churches cut down into the rock.',
    'dome spiral steps bayon bedrock brick templo bazaar',
  ),
  path(
    'frontiers',
    'Walls and frontiers',
    'What did a wall keep out, and what did it hold in?',
    'circle ramparts wall walls enclosure',
  ),
  path(
    'africa',
    'Kingdoms of Africa',
    'Tall stones in Aksum, gold in Mali, an earthen tomb in Gao and granite walls in the south.',
    'giza axum gold earth towerzim weight',
  ),
  path(
    'water',
    'Water for cities',
    'Rock basins, an aqueduct and giant dams. Every city has to solve the same problem.',
    'cisterns gard rice tarbela gorges',
  ),
  path(
    'bridges',
    'Across open air',
    'Look for the forces hidden in stone, iron and steel.',
    'gard tower iron sydney gate padma',
  ),
  path(
    'japan',
    'Japan in pictures',
    'Rain on a bridge, tea by the river and a fast train under Mount Fuji.',
    'buffalo tearoom tea rain shower drum rice train',
  ),
  path(
    'harvest',
    'How we feed ourselves',
    'From a flint blade in Egypt to terraces in India, see how people make land grow food.',
    'flint garden banquet buffalo wheat grape rice hills',
  ),
  path(
    'steam',
    'The age of steam',
    'A muddy line through England, a missed train and the great halls that railways left behind.',
    'tracks late sunday terminal sheds train',
  ),
  path(
    'delta',
    'Life on the delta',
    'Storm water, crowded streets and one very long bridge in Bangladesh.',
    'brick assembly storm survey city padma',
  ),
  path(
    'records',
    'How people kept records',
    'A statue, a map, a knotted cord and an alphabet exercise all store something for later.',
    'gudea gold knots prose letters survey',
  ),
  path(
    'planet',
    'A changing planet',
    'Satellites and cameras have watched these places for decades. What is different now?',
    'mt-st-helens columbia-glacier mesopotamia-marshes yellow-river-delta athabasca-oil-sands',
  ),
  path(
    'skylines',
    'Cities that grew',
    'Harbours and towers from Suzhou to New York, Sydney and Shanghai.',
    'boats harbour terminal opera city skyline',
  ),
]
export function draw(pool: Stop[], seen: Set<string>, random = Math.random) {
  const available = pool.filter((s) => !seen.has(s.id))
  if (!available.length && pool.length) {
    const last = [...seen].at(-1)
    pool.forEach((s) => seen.delete(s.id))
    if (pool.length > 1 && last && pool.some((s) => s.id === last))
      seen.add(last)
  }
  const choices = pool.filter((s) => !seen.has(s.id))
  const next = choices[Math.floor(random() * choices.length)]
  if (next) seen.add(next.id)
  return next
}
