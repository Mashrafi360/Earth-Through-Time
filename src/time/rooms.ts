// The front page shows ten ages in full paint. Behind it the whole atlas lies in
// one night, the sky of the front page, with one quiet light for each age. The
// map takes a breath of its age into that night, and every other page does not.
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
const { ground, deep, ink, on } = cover
const room = (a: Age, jewel: string, light: string): Age => ({
  ...a,
  material: 'plaster',
  ground: mix(ground, jewel, 0.1),
  deep: mix(deep, jewel, 0.07),
  ink,
  soft: '#bdc5d5',
  // Panels are the same night, a breath nearer to the light.
  plate: mix(mix(ground, jewel, 0.1), ink, 0.035),
  pen: ink,
  dim: '#bdc5d5',
  accent: light,
  on,
  sea: mix('#234a6d', jewel, 0.16),
  abyss: mix('#0f2740', jewel, 0.12),
  land: '#ece4d2',
  grass: '#d6d3ba',
  shade: '#66574a',
  line: '#241f20',
  glow: mix('#a9c4f5', light, 0.35),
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
export const rooms = ages.map((a) => room(a, jewels[a.id], lights[a.id]))
// The same without the breath, for the pages.
const bare = (a: Age): Age => ({ ...a, ground, deep })
export const nights = rooms.map(bare)
// Pages about no age in particular. Their light is the gold of the front page.
export const hall: Age = {
  ...bare(room(cover, '#1c4470', cover.accent)),
  id: 'hall',
  plate: mix(ground, ink, 0.035),
}
// The director says when the map is on show.
let mapped = () => false
export const onMap = (when: () => boolean) => (mapped = when)
export const roomOf = (year: number) => {
  const house = mapped() ? rooms : nights
  return house.findLast((a) => year >= a.from) ?? house[0]
}
