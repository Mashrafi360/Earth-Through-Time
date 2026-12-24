// The front page shows ten ages in full paint. Behind it the atlas is a gallery:
// pale walls, one set of soft washes for all maps, and a single deep colour that
// changes with the age, dark enough to set words in. Most of them are the age's
// own pigment, darkened. The last one is the light of screens.
import { ages, cover, type Age } from './ages.ts'

const mix = (a: string, b: string, share: number) =>
  '#' +
  [1, 3, 5]
    .map((i) => {
      const [x, y] = [a, b].map((c) => parseInt(c.slice(i, i + 2), 16))
      return Math.round(x + (y - x) * share)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')
const jewels: Record<string, string> = {
  blue: '#17639b',
  terracotta: '#a04a22',
  cinnabar: '#98271c',
  lapis: '#8a5a10',
  celadon: '#1d6b55',
  cobalt: '#1f449f',
  cochineal: '#86183c',
  prussian: '#164a70',
  mauve: '#6f3579',
  titanium: '#4733c2',
}
const room = (a: Age, jewel: string): Age => ({
  ...a,
  material: 'plaster',
  ground: mix('#f0eee9', jewel, 0.024),
  deep: mix('#dad6cd', jewel, 0.07),
  ink: mix('#151b27', jewel, 0.1),
  soft: mix('#4a505a', jewel, 0.12),
  // Panels and sheets are the night outside, in the shade of the age.
  plate: mix('#101624', jewel, 0.24),
  pen: '#f7f3ea',
  dim: mix('#c3c6cc', jewel, 0.05),
  accent: jewel,
  on: '#ffffff',
  sea: mix('#27506f', jewel, 0.14),
  abyss: mix('#0f2740', jewel, 0.12),
  land: '#f1eadb',
  grass: '#dcdac3',
  shade: '#66574a',
  line: '#241f20',
  glow: '#fff6e4',
  mark: '#efb93f',
  gloss: 0.14,
  washes: [
    '#cf8767',
    '#ddb75c',
    '#93b48a',
    '#8dabcb',
    '#b592ba',
    '#74b2aa',
    '#dba19f',
    '#b3ae66',
  ],
})
export const rooms = ages.map((a) => room(a, jewels[a.id]))
// Pages about no age in particular.
export const hall: Age = { ...room(cover, '#1c4470'), id: 'hall' }
export const roomOf = (year: number) =>
  rooms.findLast((a) => year >= a.from) ?? rooms[0]
