// The front page shows ten ages in full paint. The map behind it is a gallery by
// day: pale walls, one set of soft washes for all maps, and a single deep colour
// that changes with the age, dark enough to set words in. The last one is the
// light of screens. Everything else (Library, Play, Surprise me) is the same
// house by night: the sky of the front page, and one quiet light for each age.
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
const lights: Record<string, string> = {
  blue: '#8cbfe6',
  terracotta: '#e3a27c',
  cinnabar: '#e79684',
  lapis: '#dfb871',
  celadon: '#93c9b0',
  cobalt: '#9db4ee',
  cochineal: '#e79ab0',
  prussian: '#8fbfdb',
  mauve: '#cfa6d6',
  titanium: '#b3a9f4',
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
const night = (day: Age, light: string): Age => ({
  ...day,
  // One night for every page. Only the lamps change.
  ground: cover.ground,
  deep: cover.deep,
  ink: cover.ink,
  soft: '#bdc5d5',
  // Panels stand a little nearer to the light than the walls.
  plate: mix('#1b2845', light, 0.05),
  pen: cover.ink,
  dim: '#bdc5d5',
  accent: light,
  on: cover.on,
  glow: mix('#a9c4f5', light, 0.35),
})
export const nights = rooms.map((a) => night(a, lights[a.id]))
// What the map wears before its age is known.
export const plain = room(cover, '#1c4470')
// Pages about no age in particular. Their light is the gold of the front page.
export const hall: Age = {
  ...night(plain, cover.accent),
  id: 'hall',
  plate: '#1b2845',
}
// The director says which pages lie in the dark.
let dark = () => false
export const dusk = (when: () => boolean) => (dark = when)
export const roomOf = (year: number) => {
  const house = dark() ? nights : rooms
  return house.findLast((a) => year >= a.from) ?? house[0]
}
