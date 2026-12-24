import { alone } from '../dates'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { still, suit, useCover } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { mark } from '../app/opened'
import { Outline } from '../app/Outline'
import { scattered } from '../explore/shapes'
import { entity, profiles, span } from '../library/records'
import { Dots } from '../time/Dots'
import { moment, moments, page as story, when } from '../time/moments'
import { src, srcset, useWorks } from '../world/art'
import { Cut, allFinds, find, showing, thingAt } from '../world/things'
import { dayOf, five, type Question } from './daily'
import { page, write } from './diary'
import { Board } from './Parts'

const stock = {
  events: moments,
  things: allFinds.map((id) => ({ ...find(id), year: showing(id) })),
  // An outline has to be one clear shape before anybody can know it.
  lands: profiles
    .filter((p) => p.maps.length && !scattered(p.id))
    .map((p) => ({ ...p, year: p.start.year })),
}
const today = () => dayOf(new Date())

const asks: Record<Question['kind'], (id: string) => string> = {
  first: () => 'Which of these came first?',
  when: () => 'When did this happen?',
  where: () => 'Where did this happen?',
  made: () => 'When was this made?',
  whose: () => 'Whose land is this?',
}
const label = ({ kind }: Question, id: string) =>
  kind === 'first'
    ? moment(id)!.title
    : kind === 'when'
      ? alone(when(moment(id)!))
      : kind === 'where'
        ? moment(id)!.place
        : kind === 'made'
          ? find(id).date
          : entity(id)!.name
// What a question was about: its name, one line about it, and where to read on.
function told({ kind, id }: Question) {
  if (kind === 'made') {
    const f = find(id)
    return { title: f.name, note: f.date, href: thingAt(id), year: showing(id) }
  }
  if (kind === 'whose') {
    const p = entity(id)!
    return {
      title: p.name,
      note: span(p),
      href: '#/profile/' + id,
      year: p.start.year,
    }
  }
  const m = moment(id)!
  return {
    title: m.title,
    note: alone(when(m)) + ', ' + m.place,
    href: story(m),
    year: m.year,
  }
}
// New colours spread over the page from the spot that was touched. Paper and ink
// that fade into each other would hide the words for a moment.
let last: ViewTransition | undefined
function spread(change: () => void, { x, y }: { x: number; y: number }) {
  const root = document.documentElement
  if (!document.startViewTransition || still.matches) return change()
  root.classList.add('spreading')
  const next = document.startViewTransition(() => flushSync(change)),
    far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  last = next
  next.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${far}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 620,
          easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    // The browser may skip it, for one when the window is hidden.
    .catch(() => {})
  void next.finished.finally(() => {
    if (last === next) root.classList.remove('spreading')
  })
}
const middle = (e: Element) => {
  const r = e.getBoundingClientRect()
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}
export default function Daily() {
  const [day] = useState(today),
    round = useMemo(() => five(day, stock), [day]),
    [diary, turn] = useState(() => page(day)),
    // The question on show. After the last one comes the result.
    [at, go] = useState(diary.picks.length),
    title = useRef<HTMLHeadingElement>(null),
    q = round[at],
    pick = diary.picks[at],
    solved = pick !== undefined
  useCover('Today’s five', 'hall')
  // The answer puts the page in the colours of its own time.
  useLayoutEffect(() => {
    if (q && solved) suit(told(q).year)
    else suit('hall')
  }, [q, solved])
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [at])
  const choose = (n: number, spot: { x: number; y: number }) => {
    if (solved) return
    const picks = [...diary.picks, n],
      next = {
        ...diary,
        picks,
        row: diary.row + (picks.length === round.length ? 1 : 0),
      }
    write(next)
    spread(() => turn(next), spot)
    if (q.kind === 'made') mark(`thing/${q.id}`)
    else if (q.kind === 'whose') mark(`people/${q.id}`)
    else mark(`event/${q.id}`)
  }
  if (!q) return <Result round={round} picks={diary.picks} row={diary.row} />
  const about = told(q),
    right = pick === q.right
  return (
    <main id="main" tabIndex={-1} className="game daily-game">
      <Board at={at + 1} of={round.length}>
        <span className="hidden">
          {diary.picks.filter((n, i) => n === round[i].right).length} right so
          far
        </span>
        <Marks round={round} picks={diary.picks} />
      </Board>
      <section className="asking" key={at}>
        <Clue q={q} solved={solved} />
        <div className="says">
          <h1 ref={title} tabIndex={-1}>
            {asks[q.kind](q.id)}
          </h1>
          {(q.kind === 'when' || q.kind === 'where') && (
            <p className="named">{moment(q.id)!.title}</p>
          )}
          {q.kind === 'made' && <p className="named">{find(q.id).name}</p>}
          <ul className={'answers of-' + q.kind}>
            {q.options.map((id, n) => (
              <li key={id}>
                <button
                  onClick={(e) => choose(n, middle(e.currentTarget))}
                  aria-disabled={solved || undefined}
                  className={
                    !solved
                      ? ''
                      : n === q.right
                        ? 'right'
                        : n === pick
                          ? 'wrong'
                          : 'rest'
                  }
                >
                  <span>
                    {label(q, id)}
                    {solved && q.kind === 'first' && (
                      <small>{alone(when(moment(id)!))}</small>
                    )}
                  </span>
                  {solved && n === q.right && <Icon name="tick" />}
                  {solved && n === pick && !right && <Icon name="close" />}
                </button>
              </li>
            ))}
          </ul>
          <div className="outcome" role="status">
            {solved && (
              <>
                <p>
                  <b>{right ? 'Right.' : 'Not this time.'}</b> {about.title},{' '}
                  {about.note}.
                </p>
                <button
                  className="solid"
                  onClick={(e) =>
                    spread(() => {
                      go(at + 1)
                      scrollTo({ top: 0, behavior: 'instant' })
                    }, middle(e.currentTarget))
                  }
                >
                  {at + 1 === round.length
                    ? 'See your result'
                    : 'Next question'}
                  <Icon name="right" />
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
// One mark for each question: right, wrong or still to come.
const Marks = ({ round, picks }: { round: Question[]; picks: number[] }) => (
  <span className="tally" aria-hidden="true">
    {round.map((q, i) => (
      <i
        key={i}
        className={
          picks[i] === undefined ? '' : picks[i] === q.right ? 'hit' : 'miss'
        }
      />
    ))}
  </span>
)
function Clue({ q, solved }: { q: Question; solved: boolean }) {
  const { works } = useWorks(),
    m = moment(q.id),
    w = m?.art ? works?.find((w) => w.id === m.art) : undefined
  if (q.kind === 'made')
    return (
      <div className="clue-art is-thing" aria-hidden="true">
        <Cut id={q.id} eager />
      </div>
    )
  if (q.kind === 'whose')
    return (
      <div className="clue-art is-land" aria-hidden="true">
        <Outline id={q.id} />
      </div>
    )
  if (q.kind === 'first' && !solved)
    return (
      <div className="clue-art is-many" aria-hidden="true">
        <Dots at={q.options.map((id) => moment(id)!.at)} />
      </div>
    )
  return (
    <div className="clue-art is-event" aria-hidden="true">
      {w ? (
        <img
          src={src(w, 900)}
          srcSet={srcset(w)}
          sizes="(max-width: 720px) 92vw, 46vw"
          alt=""
        />
      ) : q.kind === 'where' && !solved ? (
        // The map keeps the place to itself until somebody has answered.
        <Dots at={q.options.map((id) => moment(id)!.at)} />
      ) : (
        <Dots at={[m!.at]} near />
      )}
    </div>
  )
}
function Result({
  round,
  picks,
  row,
}: {
  round: Question[]
  picks: number[]
  row: number
}) {
  const right = round.filter((q, i) => picks[i] === q.right).length
  return (
    <main id="main" tabIndex={-1} className="over-page">
      <section className="curtain daily-end">
        <Crumb to="Play" />
        <h1 tabIndex={-1}>
          <span className="hidden">Today’s five: </span>
          <span className="display total">{right}</span>
          <span>of {round.length} right</span>
        </h1>
        <p className="verdict">
          {row > 1 ? `${row} days in a row. ` : ''}Five new questions come
          tomorrow.
        </p>
        <a className="solid" href="#/play">
          Play a game
          <Icon name="right" />
        </a>
        <ol className="answers-given">
          {round.map((q, i) => {
            const t = told(q),
              hit = picks[i] === q.right
            return (
              <li key={i}>
                <a href={t.href}>
                  <span className={'mark-of ' + (hit ? 'hit' : 'miss')}>
                    <Icon name={hit ? 'tick' : 'close'} />
                    <span className="hidden">{hit ? 'Right' : 'Wrong'}</span>
                  </span>
                  <b>{t.title}</b>
                  <small>{t.note}</small>
                </a>
              </li>
            )
          })}
        </ol>
      </section>
      <Foot />
    </main>
  )
}
