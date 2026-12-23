import type { Game } from './best'
export const games: Record<
  Game,
  {
    name: string
    text: string
    // The same in a few words, for the front page.
    short: string
    count: (n: number) => string
  }
> = {
  where: {
    name: 'Where was it?',
    text: 'You see a famous place or event. Drop a pin on the globe as close to it as you can.',
    short: 'Drop a pin where it happened.',
    count: (n) => n + ' of 500 points',
  },
  year: {
    name: 'What year is it?',
    text: 'You see a map from some time in history. Read the names on it and guess the date.',
    short: 'Read the map and guess its date.',
    count: (n) => n + ' of 500 points',
  },
  order: {
    name: 'Which came first?',
    text: 'Put events into the right order. The line gets longer and the gaps get smaller.',
    short: 'Put history in the right order.',
    count: (n) => n + (n === 1 ? ' event' : ' events') + ' placed',
  },
  size: {
    name: 'Which was bigger?',
    text: 'Two empires, two outlines. Pick the one that covered more land.',
    short: 'Pick the larger of two empires.',
    count: (n) => n + ' right',
  },
}
