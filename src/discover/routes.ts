import stops from './stops.json' with { type: 'json' }
export { stops }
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
function path(
  id: string,
  title: string,
  description: string,
  keys: string,
  relation = '',
) {
  return { id, title, description, ids: keys.split(' '), relation }
}
export const journeys = [
  path(
    'stonecities',
    'Carved, stacked, afloat',
    'Follow builders from a Persian terrace to a Pacific reef. Each chose a different way to make a foundation.',
    'terrace cisterns bedrock reef',
  ),
  path(
    'passages',
    'A journey through arches',
    'Cross a valley, circle a tower and step into the domed spaces of Bengal and Agra.',
    'gard spiral brick marble',
  ),
  path(
    'spans',
    'Across open air',
    'Look for the forces hidden in a stone arch, iron lattice and suspended roadway.',
    'gard iron gate',
  ),
  path(
    'water',
    'Across the water',
    'Follow the changing relationship between rivers, cities and the people who cross them.',
    'boats tower sydney padma',
  ),
  path(
    'stone',
    'Written in stone',
    'Start on the Giza plateau. Look for the changing uses of stone in worship and public life.',
    'giza dome angkor bayon templo',
  ),
  path(
    'bengal',
    'A delta in motion',
    'From cyclone flooding to the Padma crossing, see four views of life in Bangladesh.',
    'storm survey city padma',
  ),
  path(
    'harvest',
    'The shape of a harvest',
    'From a single blade to whole hillsides, pull back to see how people make land productive.',
    'flint garden rice hills',
  ),
  path(
    'travel',
    'Moving millions',
    'From a traveler on foot to high-speed rail, trace the spaces that shape a journey.',
    'rain terminal sydney train',
  ),
  path(
    'court',
    'Images of power',
    'See how rulers have been represented in monuments, mosaics, maps and political photographs.',
    'giza mosaic gold palace',
  ),
  path(
    'everyday',
    'A day away from work',
    'A painted feast, a journey in rain and a day on a beach. Look for what each artist or photographer leaves outside the frame.',
    'banquet rain surf',
  ),
  path(
    'records',
    'Memory beyond words',
    'Read a garden painting, a knotted cord, an alphabet exercise and a survey through their very different ways of preserving knowledge.',
    'garden knots letters survey',
  ),
  path(
    'science',
    'Beyond the visible',
    'Two ways to observe the universe, from an orbiting laboratory to a mountain telescope. Then return to Earth to see the limits of one observation.',
    'orbit dish ice',
  ),
  path(
    'land',
    'Reshaping the land',
    'Explore how slopes and water guided builders from the Andes to the great river basins of Asia.',
    'ridge tarbela gorges padma',
  ),
  path(
    'clay',
    'What survives in clay?',
    'Walk forward through four millennia of animal forms, from the plains of Sumer to Java.',
    'bull calf pig',
  ),
  path(
    'stonework',
    'Builders without mortar',
    'Compare three ways of arranging stone, from upright supports to enclosing walls.',
    'circle giza enclosure',
  ),
  path(
    'coasts',
    'Courts and coastlines',
    'Move from the Red Sea to Sumatra and Java, following the material traces of courts linked to trade.',
    'axum talang pig',
  ),
  path(
    'west',
    'Wealth across the Sahel',
    'Read power in a map, an earthen monument and a gold weight. These are three distinct political settings.',
    'gold earth weight',
  ),
  path(
    'fields-of-work',
    'Making the harvest',
    'Cross from East Asian farms to European fields and vineyards through the eyes of artists.',
    'buffalo wheat grape',
  ),
  path(
    'markets',
    'A market for every morning',
    'Move from flowers to fish to the memory of a neighbourhood gathering place.',
    'flowers fish market',
  ),
  path(
    'steam',
    'A minute too late',
    'A missed train, a Sunday journey and the roofs that sheltered the railway.',
    'late sunday sheds',
  ),
  path(
    'crossings',
    'Weather on the crossing',
    'Cross Edo in two seasons before visiting the moving spans of London.',
    'shower drum tower',
  ),
  path(
    'riverfront',
    'Water at the city’s edge',
    'Visit painted and photographed watersides from Kyoto to Bordeaux and New York.',
    'tearoom bordeaux harbour',
  ),
  path(
    'recovery',
    'After the disturbance',
    'Compare decades of change around a volcano, a burned forest and a retreating glacier. Look for different timescales of recovery and loss.',
    'mt-st-helens burn-recovery-in-yellowstone columbia-glacier',
  ),
  path(
    'hand',
    'Traces of work',
    'Read the details of painted and printed workspaces, from a washday to a smithy and a market.',
    'laundry shop fish',
  ),
  path(
    'delta',
    'Where water goes',
    'Compare wetland change in Iraq, the Yellow River mouth and a bridge across a mobile river in Bangladesh.',
    'mesopotamia-marshes yellow-river-delta padma',
  ),
]
export const stories = [
  path(
    'waterworks',
    'Two ways to tame water',
    'Compare water stored in desert rock with a channel carried across a valley.',
    'cisterns gard',
    'Independent solutions to moving water by gravity. No direct transmission is inferred.',
  ),
  path(
    'capital',
    'From walls to worship',
    'The land walls defended Constantinople. After the Ottoman conquest in 1453, Hagia Sophia became a mosque. The change in political control altered the use of a sacred building.',
    'walls dome',
    'Documented transformation',
  ),
  path(
    'temples',
    'A new sacred center',
    'Two state temples in the same region preserve different expressions of Khmer kingship and religious patronage.',
    'angkor bayon',
    'Regional association',
  ),
  path(
    'goldwork',
    'How do you picture wealth?',
    'A cartographer placed gold in a ruler’s hand. Centuries later an Asante artisan put measurement into the shape of a fish. The objects come from different societies.',
    'gold weight',
    'Thematic comparison',
  ),
  path(
    'canals',
    'A city that needs its river',
    'Waterfront commerce and bridges compete for space. In London, the need for shipping access directly shaped the lifting design. Suzhou offers a different waterfront setting.',
    'boats tower',
    'Comparison and documented design constraint',
  ),
  path(
    'fields',
    'Who gets the water?',
    'Rice fields show water at plot scale. Tarbela stores water for irrigation on another river system. These sites have no direct supply connection.',
    'rice tarbela',
    'Comparison of scale',
  ),
  path(
    'speed',
    'A different pace',
    'An Edo print and a modern train photograph show how movement through Japan is pictured across two centuries. They do not establish an identical route.',
    'rain train',
    'Visual association',
  ),
  path(
    'assembly-hall',
    'Independence interrupts construction',
    'War in 1971 interrupted work on the Assembly complex. Independent Bangladesh later completed it in Dhaka. The city photograph gives a wider view of the capital.',
    'assembly city',
    'Documented interruption and later context',
  ),
  path(
    'power',
    'From reservoir to generator',
    'Both dams turn moving water into electricity. Storage and navigation also shape their designs. Power capacity alone cannot describe their costs for displaced people.',
    'tarbela gorges',
    'Shared engineering principle',
  ),
  path(
    'paired',
    'From roof to room',
    'The same Sydney building seen from outside and inside. Roof geometry shapes both the harbour skyline and the spaces for performance.',
    'opera inside',
    'Same building · different viewpoints',
  ),
  path(
    'stonepair',
    'Reading a plan from above',
    'A close look at the conical tower shows individual courses of stone. The aerial photograph places that technique within the larger enclosure.',
    'towerzim enclosure',
    'Same site · two scales',
  ),
  path(
    'print',
    'A clock and a crowd',
    'These designs share a date and a railway theme. Their later printing shows how transport jokes circulated beyond their original moment.',
    'late sunday',
    'Shared print context',
  ),
  path(
    'rainy',
    'One city in two seasons',
    'Two prints from the same series vary the weather and the shape of the crossing. These are different bridges, both in Edo.',
    'shower drum',
    'Artistic comparison',
  ),
  path(
    'shutter',
    'Print meets photography',
    'A print portrays a photographer. A second design puts the act of being photographed on display. The media coexisted.',
    'photographer lens',
    'Overlapping technologies',
  ),
  path(
    'river',
    'Cultivating an image',
    'A Japanese painting of buffalo and a Dutch wheat field both invite us to look at labour through landscape. Neither documents a shared farming technique.',
    'buffalo wheat',
    'Thematic comparison',
  ),
  path(
    'manuscript',
    'Working with words',
    'Two manuscript leaves from the Timurid period set Persian writing on the page in different ways. They belong to separate objects.',
    'prose verses',
    'Shared cultural setting',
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
