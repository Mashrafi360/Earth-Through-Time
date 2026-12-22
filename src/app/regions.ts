// Where to turn the globe for the largest places. These are viewpoints only
// and say nothing about boundaries.
export type Region = {
  name: string
  lon: number
  lat: number
  zoom: number
  ocean?: boolean
}
export const regions: Region[] = [
  { name: 'Africa', lon: 18, lat: 5, zoom: 1.3 },
  { name: 'Asia', lon: 88, lat: 38, zoom: 1.2 },
  { name: 'Europe', lon: 17, lat: 51, zoom: 2.4 },
  { name: 'North America', lon: -100, lat: 44, zoom: 1.35 },
  { name: 'South America', lon: -60, lat: -18, zoom: 1.35 },
  { name: 'Oceania', lon: 148, lat: -22, zoom: 1.5 },
  { name: 'Antarctica', lon: 6, lat: -80, zoom: 1.4 },
  { name: 'Arctic Ocean', lon: 20, lat: 82, zoom: 1.5, ocean: true },
  { name: 'Atlantic Ocean', lon: -32, lat: 10, zoom: 1, ocean: true },
  { name: 'Indian Ocean', lon: 78, lat: -18, zoom: 1.15, ocean: true },
  { name: 'Pacific Ocean', lon: -160, lat: 2, zoom: 1, ocean: true },
  { name: 'Southern Ocean', lon: -20, lat: -62, zoom: 1.1, ocean: true },
]
