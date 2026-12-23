// What the opening shows: a date on the timeline, the place the globe faces and
// who crosses the horizon. One for each of the seven ages, then seven others.
// The place is only where the globe turns to. Nothing is said about it.
export type Scene = { year: number; lon: number; lat: number; by: string }
export const scenes: Scene[] = (
  [
    [-1500, 31, 27, 'nile'],
    [-500, 24, 38, 'trireme'],
    [1350, 2, 18, 'camel'],
    [1500, -14, 38, 'caravel'],
    [1830, -2, 54, 'train'],
    [1925, 122, 34, 'plane'],
    [2000, 20, 16, 'satellite'],
    [-2500, 46, 32, 'wagon'],
    [-210, 109, 34, 'chariot'],
    [800, 10, 59, 'longship'],
    [1700, 77, 27, 'elephant'],
    [1783, 2, 48, 'balloon'],
    [1914, -84, 42, 'car'],
    [1975, -60, 5, 'jet'],
  ] as const
).map(([year, lon, lat, by]) => ({ year, lon, lat, by }))
