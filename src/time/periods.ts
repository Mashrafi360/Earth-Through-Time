import { MODERN } from '../dates.ts'
// Seven chapters that people already know. They are signposts for finding your
// way, not claims that every region changed at the same time.
export type Period = {
  id: string
  name: string
  from: number
  to: number
  // Round years, as people say them.
  dates: string
  text: string
}
export const periods: Period[] = [
  {
    id: 'first',
    name: 'First cities',
    from: -3200,
    to: -1200,
    dates: '3200 to 1200 BCE',
    text: 'Farming had fed villages for thousands of years. Now some of them grew into cities with writing, kings and monuments.',
  },
  {
    id: 'ancient',
    name: 'Ancient empires',
    from: -1199,
    to: 499,
    dates: '1200 BCE to 500 CE',
    text: 'Alphabets, coins and iron tools spread. Large empires rose around the Mediterranean and in Persia, India and China, and teachers appeared whose words people still follow.',
  },
  {
    id: 'medieval',
    name: 'Medieval world',
    from: 500,
    to: 1449,
    dates: '500 to 1450 CE',
    text: 'Islam joined lands from Spain to the Indus. China printed books and sent out great fleets. The Mongols built the largest land empire of all, and the plague followed the trade routes.',
  },
  {
    id: 'exploration',
    name: 'Exploration',
    from: 1450,
    to: 1749,
    dates: '1450 to 1750 CE',
    text: 'Ships tied every inhabited continent together. That brought new food, new wealth and new ideas. It also brought conquest, disease and the slave trade.',
  },
  {
    id: 'revolutions',
    name: 'Revolutions',
    from: 1750,
    to: 1913,
    dates: '1750 to 1914 CE',
    text: 'Steam, factories and railways changed how people worked. Americans, the French and the enslaved people of Haiti threw off their rulers, while Europe took over much of Asia and Africa.',
  },
  {
    id: 'wars',
    name: 'World wars',
    from: 1914,
    to: 1945,
    dates: '1914 to 1945 CE',
    text: 'Two world wars and a great depression came within thirty years. Empires fell, dictators rose and tens of millions of people were killed.',
  },
  {
    id: 'modern',
    name: 'Modern world',
    from: 1946,
    to: MODERN,
    dates: '1945 CE to today',
    text: 'Colonies became countries, two superpowers faced each other, and machines took people to the Moon and joined up the world.',
  },
]
export const periodOf = (year: number) =>
  periods.findLast((p) => p.from <= year) ?? periods[0]
