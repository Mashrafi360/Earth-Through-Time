import type { Game } from './best'
export const games: Record<
  Game,
  { name: string; text: string; count: (n: number) => string }
> = {
  where: {
    name: 'Where was it?',
    text: 'You see a famous place or event. Drop a pin on the globe as close to it as you can.',
    count: (n) => n + ' of 500 points',
  },
  year: {
    name: 'What year is it?',
    text: 'You see a map from some time in history. Read the names on it and guess the date.',
    count: (n) => n + ' of 500 points',
  },
  order: {
    name: 'Which came first?',
    text: 'Put events into the right order. The line gets longer and the gaps get smaller.',
    count: (n) => n + (n === 1 ? ' event' : ' events') + ' placed',
  },
  size: {
    name: 'Which was bigger?',
    text: 'Two empires, two outlines. Pick the one that covered more land.',
    count: (n) => n + ' right',
  },
}
