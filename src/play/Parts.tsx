import { useEffect, useState } from 'react'
import { veil, wear } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { heroes } from '../explore/cast'
import { find, fit, Cut } from '../world/things'
import { best, shuffle, type Game } from './best'
import { games } from './games'

// The way out, how far you are, and what you have so far.
export function Board({
  at,
  of,
  lives,
  children,
}: {
  at?: number
  of?: number
  lives?: number
  children: React.ReactNode
}) {
  return (
    <div className="board">
      <Crumb to="Play" />
      <p>
        {of && (
          <span>
            {at} of {of}
          </span>
        )}
        {lives !== undefined && (
          <span className="lives-left">
            <span className="hidden">
              {lives} of 3 {lives === 1 ? 'life' : 'lives'} left
            </span>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < lives ? '' : 'gone'} />
            ))}
          </span>
        )}
        <b>{children}</b>
      </p>
    </div>
  )
}
export type Seen = { id: string; href: string; title: string; note: string }
// The last page of every game: the result, the things of history landing on the
// stage, and a way to read about everything that came up.
export function End({
  game,
  score,
  fresh,
  recap,
  again,
}: {
  game: Game
  score: number
  fresh: boolean
  recap: Seen[]
  again: () => void
}) {
  const [crew] = useState(() =>
      shuffle(Object.values(heroes).flat()).slice(0, 9),
    ),
    record = best(game),
    others = (Object.keys(games) as Game[]).filter((g) => g !== game),
    wide = crew.reduce((n, id) => n + fit(find(id).ratio, 100).width, 0)
  useEffect(() => {
    veil(1)
    scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('result')?.focus({ preventScroll: true })
  }, [])
  return (
    <main id="main" tabIndex={-1} className="over-page">
      <section className="curtain">
        <Crumb to="Play" />
        <h1 id="result" tabIndex={-1}>
          <span className="hidden">
            {games[game].name} You got {games[game].count(score)}.{' '}
          </span>
          <span className="display total" aria-hidden="true">
            {score}
          </span>
          <span aria-hidden="true">
            {games[game].count(score).replace(/^\d+ /, '')}
          </span>
        </h1>
        <p className="verdict">
          {fresh
            ? 'That is your best yet.'
            : record && record > score
              ? `Your best is ${record}.`
              : 'Every round here teaches you something. Try again.'}
        </p>
        <div className="acts">
          <button className="solid" onClick={again}>
            Play again
          </button>
          {others.map((g) => (
            <a className="text" key={g} href={'#/play/' + g}>
              {games[g].name}
            </a>
          ))}
        </div>
        <ul
          className="crew"
          aria-hidden="true"
          style={{ '--wide': wide / 100 } as React.CSSProperties}
        >
          {crew.map((id, i) => (
            <li
              key={id}
              style={{ '--i': (i * 5) % crew.length } as React.CSSProperties}
            >
              <Cut id={id} eager />
            </li>
          ))}
        </ul>
      </section>
      {recap.length > 0 && (
        <section className="recap plate" aria-labelledby="recap">
          <h2 id="recap">Read about what you saw</h2>
          <ul>
            {recap.map((r) => (
              <li key={r.id}>
                <a href={r.href}>
                  <b>{r.title}</b>
                  <small>{r.note}</small>
                  <Icon name="right" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Foot />
    </main>
  )
}
// The colours a game wears before and after its rounds.
export const coat: Record<Game, number> = {
  where: 1000,
  year: 100,
  order: 1400,
  size: 1870,
}
export const dressed = (g: Game) => wear(coat[g])
