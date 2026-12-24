import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { MODERN, told, within } from '../dates'
import { at } from '../app/route'
import { Fact } from '../world/Plate'
import { amid, say, survey } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, srcset } from '../world/art'
import '../gallery/gallery.css'
import './story.css'

// The longer texts wait in small files of their own, one for each page.
// research/reading holds them as they were written.
const cache = new Map<string, unknown>()
export function useFile<T>(file: string) {
  const [state, set] = useState<{ file: string; value?: T }>(),
    [n, again] = useState(0)
  useEffect(() => {
    let on = true
    const read = async () => {
      if (!cache.has(file)) {
        const r = await fetch(file)
        if (!r.ok) throw Error()
        cache.set(file, await r.json())
      }
      return cache.get(file) as T
    }
    read().then(
      (value) => on && set({ file, value }),
      () => on && set({ file }),
    )
    return () => {
      on = false
    }
  }, [file, n])
  const now = state?.file === file ? state : undefined
  return {
    value: now?.value,
    failed: !!now && !now.value,
    retry: () => {
      set(undefined)
      again(n + 1)
    },
  }
}
// How long it takes to read, at the pace of a calm reader.
export const minutes = (texts: (string | undefined)[]) =>
  Math.max(1, Math.round(texts.join(' ').split(/\s+/).length / 190))

export type Part = { id: string; title: string; body: ReactNode }
// The page itself: a heading, what matters most, and then one part after the
// other in one quiet column. A list beside it leads to every part.
export function Article({
  kind,
  title,
  lede,
  picture,
  short,
  facts,
  parts,
  time,
  wait,
  children,
}: {
  kind: ReactNode
  title: string
  lede?: ReactNode
  picture?: ReactNode
  short?: string[]
  facts: [string, ReactNode][]
  parts: (Part | false | undefined | 0)[]
  time?: number
  wait?: ReactNode
  children?: ReactNode
}) {
  const list = parts.filter((p): p is Part => !!p),
    [now, setNow] = useState<string>(),
    body = useRef<HTMLDivElement>(null),
    nav = useRef<HTMLElement>(null)
  useEffect(() => {
    let frame = 0
    const look = () => {
        frame = 0
        let id: string | undefined
        for (const e of body.current?.children ?? [])
          if (e.getBoundingClientRect().top < innerHeight * 0.35) id = e.id
        setNow(id)
      },
      scroll = () => (frame ||= requestAnimationFrame(look))
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', scroll)
    }
  }, [])
  // On a low screen the list scrolls along with the reader.
  useEffect(() => {
    const on = nav.current?.querySelector<HTMLElement>('[aria-current]')
    if (on && nav.current)
      nav.current.scrollTop = on.offsetTop - nav.current.clientHeight / 2
  }, [now])
  const contents = (
    <ol>
      {list.map((p) => (
        <li key={p.id}>
          <button
            aria-current={p.id === now || undefined}
            onClick={(e) => {
              // The short list on a phone folds up behind the reader.
              e.currentTarget.closest('details')?.removeAttribute('open')
              const part = document.getElementById(p.id)
              part?.scrollIntoView({
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
              part
                ?.querySelector<HTMLElement>('h2')
                ?.focus({ preventScroll: true })
            }}
          >
            {p.title}
          </button>
        </li>
      ))}
    </ol>
  )
  return (
    <article className={'reading' + (picture ? ' pictured' : '')}>
      <header>
        <p className="kind">{kind}</p>
        <h1>{title}</h1>
        {lede}
        {!!time && <p className="pace">{time} min read</p>}
      </header>
      {picture}
      <div className="margin">
        <dl className="glance">
          {facts.map(([name, value]) => (
            <Fact key={name} name={name}>
              {value}
            </Fact>
          ))}
        </dl>
        {list.length > 2 && (
          <>
            <nav className="parts" ref={nav} aria-label="On this page">
              <b>On this page</b>
              {contents}
            </nav>
            <details className="parts">
              <summary>On this page</summary>
              {contents}
            </details>
          </>
        )}
      </div>
      <div className="column">
        {short && short.length > 0 && (
          <section className="short" aria-label="In short">
            <h2>In short</h2>
            <ul>
              {short.map((t) => (
                <li key={t}>{told(t)}</li>
              ))}
            </ul>
          </section>
        )}
        {wait}
        <div ref={body}>
          {list.map((p) => (
            <section key={p.id} id={p.id}>
              <h2 tabIndex={-1}>{p.title}</h2>
              {p.body}
            </section>
          ))}
        </div>
        {children}
      </div>
    </article>
  )
}
// Words that someone wrote for the page. An empty line starts a new paragraph.
export const Text = ({ children }: { children?: string }) =>
  children
    ? told(children)
        .split('\n')
        .map((t) => <p key={t}>{t}</p>)
    : null
export function Picture({ w, eager }: { w?: Work; eager?: boolean }) {
  const [broken, fail] = useState<string>()
  if (!w || broken === w.id) return null
  const big = w.variants.at(-1)!
  return (
    <figure
      className="plate-of"
      style={{ '--r': big.w / big.h } as CSSProperties}
    >
      <a href={'#/pictures?work=' + w.id}>
        <img
          src={src(w)}
          srcSet={srcset(w)}
          sizes="(max-width: 1000px) 94vw, 460px"
          width={big.w}
          height={big.h}
          alt={w.alt}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => fail(w.id)}
        />
      </a>
      <figcaption>
        {w.title}, {within(w.date)}.{' '}
        <small>
          {w.creator && told(w.creator) + '. '}
          {w.provider}, {w.license}.
        </small>
      </figcaption>
    </figure>
  )
}
type Dates = [number, string, [string, number, number]?][]
// Where a civilization lay: one still map, and a button for each mapped date.
export function Ground({
  id,
  name,
  codes,
  spot,
}: {
  id: string
  name: string
  codes: [number, number][]
  // The one place to show if no survey maps an extent.
  spot?: { name: string; source: string }
}) {
  const { value, failed, retry } = useFile<{ dates: Dates }>(
      `/ground/${id}.json`,
    ),
    [chosen, choose] = useState<number>(),
    row = useRef<HTMLUListElement>(null),
    dates = value?.dates ?? [],
    size = (d: string) => d.length,
    // It opens where the most is drawn.
    year =
      chosen ??
      dates.reduce<Dates[number] | undefined>(
        (a, b) => (!a || size(b[1]) > size(a[1]) ? b : a),
        undefined,
      )?.[0],
    shown = dates.find(([y]) => y === year),
    code = codes.find(([y]) => (y || MODERN) === year)?.[1]
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (on && row.current)
      row.current.scrollLeft =
        on.offsetLeft - row.current.clientWidth / 2 + on.offsetWidth / 2
  }, [year])
  return (
    <figure className="lie">
      <div className="sheet-of">
        <img
          src={`/ground/${id}.webp`}
          width={960}
          height={600}
          alt={
            shown
              ? `Relief map with the extent of ${name} in ${amid(year!)}`
              : `Relief map of the land around ${spot?.name ?? name}`
          }
          loading="lazy"
        />
        {shown && (
          <svg viewBox="0 0 1920 1200" aria-hidden="true">
            <path d={shown[1]} fillRule="evenodd" />
          </svg>
        )}
        {shown?.[2] ? (
          <Dot name={shown[2][0]} x={shown[2][1]} y={shown[2][2]} />
        ) : (
          spot &&
          !dates.length &&
          value && <Dot name={spot.name} x={480} y={300} />
        )}
      </div>
      {dates.length > 1 && (
        <ul className="choices-of" ref={row} aria-label="Dates of the map">
          {dates.map(([y]) => (
            <li key={y}>
              <button aria-pressed={y === year} onClick={() => choose(y)}>
                {say(y)}
              </button>
            </li>
          ))}
        </ul>
      )}
      <figcaption>
        {shown ? (
          <>
            The land of {name}, {amid(year!)}
            {year === MODERN || year! >= 1886
              ? ''
              : ', as modern researchers estimate it'}
            . Map data: {survey(year!).source}. Mountains, coasts and rivers are
            those of today.{' '}
            {code !== undefined && (
              <a href={at(year!, code)}>Open this map on the globe</a>
            )}
          </>
        ) : failed ? (
          <>
            The outlines did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </>
        ) : (
          value &&
          spot && (
            <>
              No survey in this atlas gives {name} an outline, so the map shows
              one place, <a href={spot.source}>{spot.name}</a>.
            </>
          )
        )}
      </figcaption>
    </figure>
  )
}
export const Dot = ({ name, x, y }: { name: string; x: number; y: number }) => (
  <span
    className={'dot-of' + (x > 640 ? ' turned' : '')}
    style={{ left: x / 9.6 + '%', top: y / 6 + '%' }}
  >
    <b>{name}</b>
  </span>
)
