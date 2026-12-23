// The front page shows every age on one Earth. Each slice is the real map of its
// own date and is named after it. Time goes west with the sun, so the next date
// comes into view as the globe turns. The slices are as wide as the lands need
// that say most at that date. The far side of the Pacific takes the rest.
const EAST = 150
export const slices: { year: number; west: number; east: number }[] = (
  [
    [-1500, 100],
    [-500, 70],
    [117, 45],
    [450, 23],
    [800, 2],
    [1450, -20],
    [1600, -58],
    [1750, -94],
    [1900, -134],
    [2000, EAST - 360],
  ] as const
).map(([year, west], i, all) => ({
  year,
  west,
  east: i ? all[i - 1][1] : EAST,
}))
export const sliceAt = (lon: number) =>
  slices.find((s) => (((lon - s.west) % 360) + 360) % 360 < s.east - s.west)!
