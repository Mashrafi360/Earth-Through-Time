// The front page shows every age on one Earth. Each slice is the real map of its
// own date and is named after it. Time goes west with the sun, so the next date
// comes into view as the globe turns. All slices are equally wide, so every year
// has the same room. They begin at the date line, where most of them lie over
// lands that are mapped at their date.
const EAST = 180
export const slices: { year: number; west: number; east: number }[] = [
  -1500, -500, 117, 450, 800, 1450, 1600, 1750, 1900, 2000,
].map((year, i, all) => {
  const wide = 360 / all.length
  return { year, west: EAST - (i + 1) * wide, east: EAST - i * wide }
})
export const sliceAt = (lon: number) =>
  slices.find((s) => (((lon - s.west) % 360) + 360) % 360 < s.east - s.west)!
