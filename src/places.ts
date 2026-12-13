// Label anchors and framing widths in degrees. These do not describe boundaries.
export type Place = {
  name: string
  lon: number
  lat: number
  span: number
  detail: string
  ocean?: boolean
}
export const places: Place[] = [
  {
    name: 'Africa',
    lon: 18,
    lat: 7,
    span: 82,
    detail:
      'Follow the light tones of the Sahara south to the greener Congo Basin. The Red Sea separates northeastern Africa from the Arabian Peninsula.',
  },
  {
    name: 'Asia',
    lon: 91,
    lat: 46,
    span: 138,
    detail:
      'Trace the high ground of the Tibetan Plateau and the arc of the Himalayas along its southern edge. To the east, the land slopes toward the Pacific.',
  },
  {
    name: 'Europe',
    lon: 19,
    lat: 52,
    span: 68,
    detail:
      'Look for the Scandinavian Peninsula in the north and the Alps just above the boot of Italy. The Mediterranean forms much of Europe’s southern coast.',
  },
  {
    name: 'North America',
    lon: -103,
    lat: 48,
    span: 116,
    detail:
      'Trace the mountain ranges along the Pacific side of the continent, then look east toward the broad interior plains and the Great Lakes.',
  },
  {
    name: 'South America',
    lon: -59,
    lat: -12,
    span: 78,
    detail:
      'The Andes run along the western edge of the continent. East of them, the Amazon Basin extends toward the Atlantic.',
  },
  {
    name: 'Oceania',
    lon: 140,
    lat: -24,
    span: 93,
    detail:
      'Find Australia’s dry interior and the mountains of New Guinea to its north. This regional view includes Australia and neighboring Pacific islands.',
  },
  {
    name: 'Antarctica',
    lon: 6,
    lat: -81,
    span: 175,
    detail:
      'Look for the Antarctic Peninsula reaching toward South America. This projection stretches land near the poles, especially here.',
  },
  {
    name: 'Arctic Ocean',
    lon: 72,
    lat: 79,
    span: 132,
    ocean: true,
    detail:
      'Look north of Eurasia and North America. The top edge of this map represents a single point, the North Pole.',
  },
  {
    name: 'Atlantic Ocean',
    lon: -34,
    lat: 24,
    span: 109,
    ocean: true,
    detail:
      'Follow the ocean between the Americas to the west and Europe and Africa to the east.',
  },
  {
    name: 'Indian Ocean',
    lon: 78,
    lat: -20,
    span: 106,
    ocean: true,
    detail:
      'Look between Africa and Australia, south of the Indian subcontinent. Madagascar sits off Africa’s southeastern coast.',
  },
  {
    name: 'Pacific Ocean',
    lon: -125,
    lat: -10,
    span: 150,
    ocean: true,
    detail:
      'Pan west from the Americas toward the islands of Oceania and the eastern shores of Asia. The map wraps at the antimeridian.',
  },
  {
    name: 'Southern Ocean',
    lon: -5,
    lat: -60,
    span: 162,
    ocean: true,
    detail:
      'Follow the open water around Antarctica, south of the Atlantic, Indian and Pacific oceans.',
  },
]
export function search(query: string) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return places.filter((p) =>
    words.every((word) =>
      (p.name + (p.name === 'Oceania' ? ' Australia' : ''))
        .toLowerCase()
        .includes(word),
    ),
  )
}
