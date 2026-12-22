import { moment, type Tour } from '../time/moments'

// Who stands on the covers. Every one is an object from the shelf beside the
// globe, chosen by hand. The first is the best known and shows on its own where
// there is little room.
export const heroes: Record<string, string[]> = {
  first: [
    'oi-a2e34048ebfb8377', // Nefertiti
    'met-544227', // Blue hippo
    'wm-9b7b1f8dee28', // Laws of Hammurabi
    'met-324062', // Unicorn seal
    'met-329072', // Gudea of Lagash
    'met-329081', // Early writing
    'met-254587', // Harp player
  ],
  ancient: [
    'oi-2d0e2d7d0d993306', // Terracotta warrior
    'oi-5ba49d50ee05a85c', // Winged Victory
    'oi-5fd4bffa1a87dcb2', // Olmec head
    'oi-f8d03dba00206630', // Emperor Augustus
    'met-322608', // Assyrian winged bull
    'oi-efba6d8f0e0e7662', // Rosetta Stone
    'met-38198', // Gupta Buddha
  ],
  medieval: [
    'met-22506', // Samurai armour
    'oi-c68b4c77032b08c9', // Viking ship
    'oi-26114700c478694c', // Moai
    'met-444408', // Astrolabe
    'cma-111811', // Dancing Shiva
    'cma-170115', // Maya lord
    'met-454662', // Blue Qur’an
  ],
  exploration: [
    'met-318622', // Queen Idia
    'met-503045', // Stradivari violin
    'met-193606', // Clockwork globe
    'met-23936', // Henry VIII’s armour
    'cma-128191', // Llama with packs
    'met-356497', // Dürer’s rhinoceros
    'cma-151444', // Round white jar
  ],
  revolutions: [
    'oi-5d2877fbd6840887', // Stephenson’s Rocket
    'si-44bbfdb1fcb1', // Edison lamp
    'met-45434', // The Great Wave
    'si-66148efefe9c', // Bell’s telephone
    'met-208578', // Benjamin Franklin
    'cma-138379', // Antelope headdress
    'si-541102795517', // Edison’s phonograph
  ],
  wars: [
    'oi-01f9d5f71c35c05d', // Spitfire
    'oi-cd65eb0e8f372c8e', // Enigma machine
    'si-affa4ebaf8eb', // Ford Model T
    'si-627c7547a5a8', // Typewriter
    'cma-160750', // Yam mask
    'si-aab4f5ab265e', // Folding camera
    'si-307efe3497e8', // Armstrong’s trumpet
  ],
  modern: [
    'si-0d60b17c5459', // Apollo 11 capsule
    'oi-51ee300dd4810f51', // First iPhone
    'oi-a8805a358f9b6949', // Rubik’s Cube
    'oi-2fcaa8339158eb3e', // Macintosh
    'cma-159011', // Beaded crown
    'si-a88096f16e11', // Chuck Berry’s guitar
    'oi-6e99df18006a75f7', // Game Boy
  ],
}
// Two or three for each guided tour.
export const casts: Record<string, string[]> = {
  big: ['met-329081', 'oi-f8d03dba00206630', 'si-0d60b17c5459'],
  cities: ['met-543882', 'met-324062', 'met-323735'],
  rome: ['oi-f8d03dba00206630', 'oi-4f4f743e9a5868ff', 'met-252884'],
  ideas: ['met-38198', 'met-468346', 'met-454662'],
  rights: ['si-82363c213b11', 'si-221bf1205688', 'si-e1a3f98ce057'],
  words: ['oi-86d94119892b6350', 'met-329081', 'oi-2fcaa8339158eb3e'],
  science: ['met-193606', 'si-44bbfdb1fcb1', 'si-bafcb54eb59a'],
  asia: ['si-f934d357f003', 'met-39624', 'cma-111799'],
  oceans: ['oi-c68b4c77032b08c9', 'oi-26114700c478694c', 'met-444408'],
  revolutions: ['met-208578', 'oi-5d2877fbd6840887', 'si-221bf1205688'],
  wars: ['oi-01f9d5f71c35c05d', 'oi-cd65eb0e8f372c8e', 'oi-ad5a08863ace44fe'],
  coldwar: ['si-0d60b17c5459', 'si-24dc316b3cf7', 'si-3f12e80dba9e'],
  freedom: ['si-221bf1205688', 'cma-159011', 'met-208578'],
  china: ['oi-2d0e2d7d0d993306', 'met-39666', 'si-545da89c6a97'],
  southasia: ['cma-111811', 'met-324062', 'cma-130076'],
  africa: ['met-318622', 'met-543882', 'cma-148158'],
  americas: ['oi-5fd4bffa1a87dcb2', 'cma-170115', 'cma-128191'],
}
// A tour wears the colours of the time around its middle stop.
export const mood = (t: Tour) => {
  const y = t.ids.map((id) => moment(id)!.year).sort((a, b) => a - b)
  return y[Math.floor(y.length / 2)]
}
// The one picture on the cover of each picture tour, by its stop.
export const covers: Record<string, string> = {
  wonders: 'ridge',
  worship: 'dome',
  frontiers: 'ramparts',
  africa: 'towerzim',
  water: 'gard',
  bridges: 'gate',
  japan: 'shower',
  harvest: 'hills',
  steam: 'sheds',
  delta: 'padma',
  records: 'gudea',
  planet: 'columbia-glacier',
  skylines: 'skyline',
}
