import { alone } from '../dates'
import { useEffect, useRef, useState } from 'react'
import { still, useCover } from '../app/director'
import { Icon } from '../app/Icon'
import { mark } from '../app/opened'
import { Dots } from '../time/Dots'
import { brief, link, moments, when, type Moment } from '../time/moments'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { keep, shuffle } from './best'
import { Board, End, coat } from './Parts'

export default function Order() {
  const [n, again] = useState(0)
  useCover('Which came first?', coat.order)
  return <Line key={n} again={() => again(n + 1)} />
}
const Face = ({ m, art }: { m: Moment; art?: Work }) =>
  art ? (
    <img
      src={src(art, 360)}
      srcSet={srcset(art)}
      sizes="(max-width: 720px) 40vw, 300px"
      alt=""
      decoding="async"
    />
  ) : (
    <Dots at={[m.at]} near />
  )
function Line({ again }: { again: () => void }) {
  const [deck] = useState(() => shuffle(moments)),
    { works } = useWorks(),
    [line, setLine] = useState([deck[0]]),
    [at, setAt] = useState(1),
    [lives, setLives] = useState(3),
    [last, setLast] = useState<{ m: Moment; right: boolean }>(),
    [over, end] = useState<{ fresh: boolean }>(),
    strip = useRef<HTMLOListElement>(null),
    finish = useRef<HTMLButtonElement>(null),
    now = deck[at],
    score = at - 1 - (3 - lives),
    done = !lives || !now,
    picture = (m: Moment) => works?.find((w) => w.id === m.art)
  // Keep the card that was just placed in sight.
  useEffect(() => {
    const box = strip.current,
      card = box?.querySelector<HTMLElement>('.new')
    if (box && card)
      box.scrollTo({
        left: card.offsetLeft + card.offsetWidth / 2 - box.clientWidth / 2,
        behavior: still.matches ? 'auto' : 'smooth',
      })
  }, [line])
  // The gaps are gone after the last card, so the keyboard moves on.
  useEffect(() => {
    if (done) finish.current?.focus({ preventScroll: true })
  }, [done])
  if (over)
    return (
      <End
        game="order"
        score={score}
        fresh={over.fresh}
        again={again}
        recap={line.map((m) => ({
          id: m.id,
          href: link(m),
          title: m.title,
          note: alone(when(m)) + ', ' + m.place,
        }))}
      />
    )
  const place = (i: number) => {
    const right =
      (!i || line[i - 1].year <= now.year) &&
      (i === line.length || now.year <= line[i].year)
    // A wrong card moves to where it belongs.
    const to = right ? i : line.filter((m) => m.year <= now.year).length
    setLine([...line.slice(0, to), now, ...line.slice(to)])
    setLast({ m: now, right })
    if (!right) setLives(lives - 1)
    setAt(at + 1)
    mark(`event/${now.id}`)
  }
  return (
    <main id="main" tabIndex={-1} className="game order-game">
      <Board lives={lives}>{score} placed</Board>
      <section className="question">
        {done ? (
          <div className="says">
            <h1>That was the last one</h1>
            <p role="status">
              {last && `${last.m.title}: ${when(last.m)}.`} You placed {score}{' '}
              events in the right order.
            </p>
            <div className="acts">
              <button
                ref={finish}
                className="solid"
                onClick={() => end({ fresh: keep('order', score) })}
              >
                See your result
                <Icon name="right" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="card-new" key={now.id}>
              <Face m={now} art={picture(now)} />
            </div>
            <div className="says">
              <p>Where does this go?</p>
              <h1 key={now.id}>{now.title}</h1>
              <p>{now.place}</p>
              <p
                className={'verdict' + (last?.right ? '' : ' no')}
                role="status"
              >
                {last
                  ? `${last.right ? 'Right.' : 'Not quite.'} ${last.m.title}: ${when(last.m)}.`
                  : 'Choose a gap in the line below. Earlier is on the left.'}
              </p>
            </div>
          </>
        )}
      </section>
      <ol
        className="line"
        ref={strip}
        tabIndex={0}
        aria-label="Events in order"
      >
        {line.map((m, i) => (
          <li
            key={m.id}
            className={
              m === last?.m ? 'new' + (last.right ? '' : ' wrong') : ''
            }
          >
            {!done && (
              <button
                className="gap"
                onClick={() => place(i)}
                aria-label={
                  i
                    ? `Between ${line[i - 1].title} and ${m.title}`
                    : 'Before ' + m.title
                }
              >
                <Icon name="plus" />
              </button>
            )}
            <div>
              <Face m={m} art={picture(m)} />
              <b className="happened">{brief(m)}</b>
              <span>{m.title}</span>
            </div>
            {!done && i === line.length - 1 && (
              <button
                className="gap"
                onClick={() => place(i + 1)}
                aria-label={'After ' + m.title}
              >
                <Icon name="plus" />
              </button>
            )}
          </li>
        ))}
      </ol>
    </main>
  )
}
