import { Foot } from '../app/Foot'
import './frame.css'

// Everything behind Library and Play is built the same way: a row of large
// words on top, at most one row of choices, then one kind of thing that fills
// the first screen. The foot always waits below it.
const ways = [
  ['Times', '#/explore'],
  ['Civilizations', '#/people'],
  ['Tours', '#/tours'],
  ['Pictures', '#/pictures'],
  ['Compare', '#/compare'],
] as const
export type Way = (typeof ways)[number][0]

export function Hall({
  here,
  title,
  choices,
  children,
  after,
}: {
  here?: Way
  // A hall with a single page has its name alone.
  title?: string
  choices?: React.ReactNode
  children: React.ReactNode
  // Comes below the first screen.
  after?: React.ReactNode
}) {
  return (
    <main id="main" tabIndex={-1} className="hall">
      <div className="first-screen">
        <header className="ways-in">
          {here ? (
            <nav aria-label="Library">
              {ways.map(([name, href]) =>
                name === here ? (
                  <h1 key={name}>
                    <a href={href} aria-current="page">
                      {name}
                    </a>
                  </h1>
                ) : (
                  <a key={name} href={href}>
                    {name}
                  </a>
                ),
              )}
            </nav>
          ) : (
            <h1>{title}</h1>
          )}
        </header>
        {choices}
        {children}
      </div>
      {after}
      <Foot />
    </main>
  )
}
// One row of choices. What was chosen stays lit.
export function Choices<K extends string>({
  label,
  list,
  now,
  pick,
  children,
}: {
  label: string
  list: readonly (readonly [key: K, name: string])[]
  now?: K
  pick: (key: K) => void
  children?: React.ReactNode
}) {
  return (
    <div className="choices">
      <ul aria-label={label}>
        {list.map(([key, name]) => (
          <li key={key}>
            <button
              aria-pressed={key === now}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({
                  inline: 'center',
                  block: 'nearest',
                  behavior: 'smooth',
                })
                pick(key)
              }}
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </div>
  )
}
// A large painted door with a small picture of what is behind it.
export function Tile({
  href,
  name,
  text,
  paint,
  kind,
  note,
  children,
}: {
  href: string
  name: string
  text: string
  paint: React.CSSProperties
  kind: string
  note?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <li className={'tile is-' + kind} style={paint}>
      <a href={href}>
        <span className="motif" aria-hidden="true">
          {children}
        </span>
        <h2>{name}</h2>
        <span className="gist">{text}</span>
        {note && <small>{note}</small>}
      </a>
    </li>
  )
}
