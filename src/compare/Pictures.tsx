import { told } from '../dates'
import { say } from '../time/words'
import { useEffect, useRef, useState } from 'react'
import pairs from '../../research/pairs.json'
import { still, useCover } from '../app/director'
import { note, useRoute } from '../app/route'
import { entity, inline } from '../library/records'
import { Foot } from '../app/Foot'

type Pair = (typeof pairs)[number]
type Shot = Pair['images'][number] & { observed?: string }
const date = (i: Shot) => {
  const on = i.observed ?? String(i.year)
  return told(
    on.length < 5
      ? on
      : new Date(on).toLocaleDateString('en-GB', {
          dateStyle: 'long',
          timeZone: 'UTC',
        }),
  )
}
// The year is large. Its era stands small beside it and a known day above it.
const Large = ({ of }: { of: Shot }) => {
  const [on, era] = date(of).split('\u00a0'),
    year = on.slice(-4),
    day = on.slice(0, -4).trim()
  return (
    <b aria-hidden="true">
      {day && <small className="day">{day}</small>}
      {year}
      <small>{era}</small>
    </b>
  )
}
function Slide({ pair }: { pair: Pair }) {
  const box = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    [bad, fail] = useState(false),
    [a, b] = pair.images as Shot[]
  // The numerals grow heavier as their picture takes over.
  const cut = (n: number) => {
    const s = box.current!.style
    s.setProperty('--cut', n + '%')
    s.setProperty('--first', String(180 + n * 6.6))
    s.setProperty('--last', String(180 + (100 - n) * 6.6))
    if (input.current) input.current.value = String(n)
  }
  useEffect(() => {
    if (still.matches) return cut(50)
    let raf = 0
    const from = performance.now() + 500,
      step = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - from) / 1900)),
          e = 1 - (1 - t) ** 3
        cut(100 - 50 * e)
        if (t < 1) raf = requestAnimationFrame(step)
      }
    raf = requestAnimationFrame(step)
    const stop = () => cancelAnimationFrame(raf)
    const el = input.current
    el?.addEventListener('pointerdown', stop)
    el?.addEventListener('keydown', stop)
    return () => {
      stop()
      el?.removeEventListener('pointerdown', stop)
      el?.removeEventListener('keydown', stop)
    }
  }, [])
  return (
    <div className="slide" ref={box}>
      <p className="ends" aria-hidden="true">
        <Large of={a} />
        <Large of={b} />
      </p>
      <div className="laid">
        {[b, a].map((i) => (
          <img
            key={i.id}
            src={`/pairs/${i.id}.webp`}
            width={i.width}
            height={i.height}
            alt={`${pair.title}, ${date(i)}. ${i.description}`}
            onError={() => fail(true)}
          />
        ))}
        <i aria-hidden="true" />
        <input
          ref={input}
          type="range"
          min={0}
          max={100}
          step={0.5}
          defaultValue={100}
          aria-label={`Divider between ${date(a)} and ${date(b)}`}
          onChange={(e) => cut(Number(e.target.value))}
        />
      </div>
      {bad && <p role="alert">One of these pictures did not load.</p>}
    </div>
  )
}
function Both({ pair }: { pair: Pair }) {
  const [bad, fail] = useState(false)
  return (
    <div className="both">
      {(pair.images as Shot[]).map((i) => (
        <figure key={i.id}>
          <Large of={i} />
          <img
            src={`/pairs/${i.id}.webp`}
            width={i.width}
            height={i.height}
            alt={`${pair.title}, ${date(i)}. ${i.description}`}
            onError={() => fail(true)}
          />
        </figure>
      ))}
      {bad && <p role="alert">One of these pictures did not load.</p>}
    </div>
  )
}
export function Pictures() {
  const { query } = useRoute(),
    pair = pairs.find((p) => p.id === query.get('pair')) ?? pairs[0],
    top = useRef<HTMLDivElement>(null),
    who = entity(pair.entity)
  useCover(pair.title + ', then and now', pair.images[1].year)
  return (
    <>
      <section className="then" ref={top} key={pair.id}>
        <div>
          <h1>{pair.title}</h1>
          <p className="lede">{pair.story}</p>
          {(pair.images as Shot[]).map((i) => (
            <p key={i.id} className="fine">
              <b>{date(i)}</b> {i.description}{' '}
              <a href={i.source}>{i.creator}</a>,{' '}
              <a href={i.terms}>{i.license}</a>
            </p>
          ))}
          <p className="fine">
            {pair.aligned
              ? 'Both views share one frame. Season, sensor and processing can change the colours.'
              : 'The camera stood in different places, so these cannot be laid over each other.'}
          </p>
          {who && (
            <a className="text" href={'#/profile/' + who.id}>
              The story of {inline(who.name)}
            </a>
          )}
        </div>
        {pair.aligned ? <Slide pair={pair} /> : <Both pair={pair} />}
      </section>
      <section className="more plate">
        <h2>All places</h2>
        <ul>
          {pairs.map((p) => (
            <li key={p.id}>
              <button
                aria-current={p === pair}
                onClick={() => {
                  note('#/compare?tab=photos&pair=' + p.id)
                  scrollTo({
                    top: 0,
                    behavior: still.matches ? 'auto' : 'smooth',
                  })
                }}
              >
                <span aria-hidden="true">
                  {p.images.map((i) => (
                    <img
                      key={i.id}
                      src={`/pairs/${i.id}.webp`}
                      alt=""
                      loading="lazy"
                    />
                  ))}
                </span>
                <b>{p.title}</b>
                <small>
                  {p.images[0].year} and {say(p.images[1].year)}
                </small>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Foot />
    </>
  )
}
