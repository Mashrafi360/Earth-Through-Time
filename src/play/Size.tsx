import { useEffect, useMemo, useRef, useState } from 'react'
import { useCover, wear } from '../app/director'
import { Icon } from '../app/Icon'
import { entity } from '../library/records'
import { useSizes, type Size as Row } from '../library/useSizes'
import { ageOf } from '../time/ages'
import { say } from '../time/words'
import { keep } from './best'
import { Board, End, coat, type Seen } from './Parts'

const W = 100,
  H = 74,
  land = (km: number) =>
    km >= 1e6
      ? +(km / 1e6).toPrecision(2) + ' million\u00a0km²'
      : (+km.toPrecision(2)).toLocaleString('en') + '\u00a0km²'
// The pairs start far apart and come closer with every right answer.
function pair(rows: Row[], score: number, used: Set<string>): [Row, Row] {
  const least = Math.max(1.25, 3 - score * 0.2),
    most = Math.max(2, 9 - score * 0.6),
    fresh = rows.filter((r) => !used.has(r[0])),
    pool = fresh.length > 12 ? fresh : rows
  let best: [Row, Row] | undefined
  for (let i = 0; i < 400; i++) {
    const a = pool[Math.floor(Math.random() * pool.length)],
      b = pool[Math.floor(Math.random() * pool.length)],
      k = a[4] / b[4]
    if (a !== b && Math.max(k, 1 / k) >= 1.25) best ??= [a, b]
    if (Math.max(k, 1 / k) >= least && Math.max(k, 1 / k) <= most) return [a, b]
  }
  return best ?? [pool[0], pool.at(-1)!]
}
// Both outlines fill their frame until the answer. Then they share one scale.
function Shape({ row, scale }: { row: Row; scale?: number }) {
  const [, , w, h, , d] = row,
    k = scale ?? Math.min(W / w, H / h)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <g
        style={{
          transform: `translate(${(W - w * k) / 2}px, ${(H - h * k) / 2}px) scale(${k})`,
        }}
      >
        <path d={d} fillRule="evenodd" />
      </g>
    </svg>
  )
}
export default function Size() {
  const [n, again] = useState(0),
    { rows, failed, retry } = useSizes()
  useCover('Which was bigger?', coat.size)
  // Two empires lay scattered across the oceans. A flat outline bends their far
  // lands, and the map of 1860 leaves out lands Britain ruled, so neither would
  // make a fair question.
  const fair = useMemo(
    () => rows?.filter((r) => !['britain', 'spain'].includes(r[0])),
    [rows],
  )
  if (!fair)
    return (
      <main id="main" tabIndex={-1} className="game size-game">
        <Board>0 right</Board>
        <p className="wait" role={failed ? 'alert' : 'status'}>
          {failed ? 'The outlines did not load. ' : 'Loading the outlines'}
          {failed && (
            <button className="text" onClick={retry}>
              Try again
            </button>
          )}
        </p>
      </main>
    )
  return <Duel key={n} rows={fair} again={() => again(n + 1)} />
}
function Duel({ rows, again }: { rows: Row[]; again: () => void }) {
  const [two, setTwo] = useState(() => pair(rows, 0, new Set())),
    [lives, setLives] = useState(3),
    [score, setScore] = useState(0),
    [chosen, choose] = useState<number>(),
    [recap, setRecap] = useState<Seen[]>([]),
    [over, end] = useState<{ fresh: boolean }>(),
    next = useRef<HTMLButtonElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    big = two[0][4] > two[1][4] ? 0 : 1,
    open = chosen !== undefined,
    times = two[big][4] / two[1 - big][4],
    // Two empires of one age wear the same colour, so one half turns darker.
    same = new Set(two.map((r) => ageOf(Math.min(1920, r[1])))).size === 1,
    scale = Math.min(...two.map(([, , w, h]) => Math.min(W / w, H / h)))
  useEffect(() => {
    if (open) next.current?.focus({ preventScroll: true })
    else if (recap.length) title.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  if (over)
    return (
      <End
        game="size"
        score={score}
        fresh={over.fresh}
        again={again}
        recap={recap}
      />
    )
  const pick = (i: number) => {
    choose(i)
    if (i === big) setScore(score + 1)
    else setLives(lives - 1)
    setRecap([
      ...recap,
      ...two
        .filter(([id]) => !recap.some((r) => r.id === id))
        .map(([id, y, , , km]) => ({
          id,
          href: '#/profile/' + id,
          title: entity(id)!.name,
          note: `${land(km)}, ${say(y)}`,
        })),
    ])
  }
  return (
    <main id="main" tabIndex={-1} className="game size-game">
      <Board lives={lives}>{score} right</Board>
      <h1 ref={title} tabIndex={-1}>
        {!open ? (
          'Which one was bigger?'
        ) : (
          <span role="status">
            {chosen === big ? 'Right. ' : 'No. '}
            {entity(two[big][0])!.name},{' '}
            {times >= 10 ? Math.round(times) : +times.toFixed(1)} times as large
          </span>
        )}
      </h1>
      <div className={'sides' + (open ? ' open' : '') + (same ? ' same' : '')}>
        {two.map((row, i) => (
          <button
            key={row[0]}
            style={wear(Math.min(1920, row[1]))}
            className={
              open
                ? (i === big ? 'won' : 'less') + (i === chosen ? ' mine' : '')
                : ''
            }
            aria-disabled={open || undefined}
            onClick={() => !open && pick(i)}
          >
            <Shape row={row} scale={open ? scale : undefined} />
            <b className="display">{entity(row[0])!.name}</b>
            <span>
              {say(row[1])}
              {open && `, ${land(row[4])}`}
            </span>
          </button>
        ))}
      </div>
      <div className="foot-note">
        {open ? (
          <button
            ref={next}
            className="solid"
            onClick={() => {
              if (!lives) return end({ fresh: keep('size', score) })
              choose(undefined)
              setTwo(pair(rows, score, new Set(recap.map((r) => r.id))))
            }}
          >
            {lives ? 'Next pair' : 'See your result'}
            <Icon name="right" />
          </button>
        ) : (
          <p>
            Each outline fills its frame, so they are not at the same scale yet.
          </p>
        )}
        <p className="fine">
          {open && 'Now both are at one scale. '}
          Sizes are measured on the maps in this atlas. Borders before 1886 CE
          are estimates.
        </p>
      </div>
    </main>
  )
}
