import { useEffect } from 'react'
import { clear, go, veil } from '../app/director'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { Outline } from '../app/Outline'
import { forget, useSeen } from '../app/opened'
import { surprise, total } from '../app/surprise'
import { journeys } from '../discover/routes'
import { cities, entity, profiles } from '../library/records'
import { tours } from '../time/moments'
import { periods } from '../time/periods'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { Cut } from '../world/things'
import crowd from '../play/crowd.json'
import { heroes } from './cast'
import { PictureCover, TourCover } from './Covers'
import { paint } from './spans'
import './explore.css'

// The first shelf of tours, for someone who has not taken one yet.
const first = ['big', 'rome', 'rights', 'oceans', 'science'],
  // Outlines people may know, from every inhabited part of the world.
  known = [
    'egypt',
    'rome',
    'mongol',
    'mali',
    'inca',
    'mughal',
    'ottoman',
    'ming',
    'khmer',
    'maya',
  ].filter((id) => entity(id)),
  towns = new Set(cities.map(([id]) => id)).size,
  // Works on the door to the pictures.
  hung = ['met-45434', 'met-437881', 'met-436535', 'wm-9e6354dfe6e3']

function Posters() {
  return (
    <ol className="times">
      {periods.map((p) => (
        <li key={p.id} style={paint(p)}>
          <a href={'#/time/' + p.id}>
            <span className="when-it-was">{p.dates}</span>
            <h3>{p.name}</h3>
            <span className="gist">{p.text.split(/(?<=\.) /)[0]}</span>
            <span className="cast">
              {heroes[p.id].slice(0, 3).map((id) => (
                <Cut key={id} id={id} eager />
              ))}
            </span>
          </a>
        </li>
      ))}
    </ol>
  )
}
const Hung = ({ works }: { works?: Work[] }) => (
  <span className="hung" aria-hidden="true">
    {hung
      .map((id) => works?.find((w) => w.id === id))
      .filter((w) => !!w)
      .map((w) => (
        <img
          key={w.id}
          src={src(w, 360)}
          srcSet={srcset(w)}
          sizes="200px"
          alt=""
          loading="lazy"
          decoding="async"
        />
      ))}
  </span>
)
// World population at the published dates since 1800, lowest estimates.
const recent = (crowd as number[][]).filter(([y]) => y >= 1800),
  most = recent.at(-1)![1]
const Rows = () => (
  <span className="rows" aria-hidden="true">
    {recent.map(([y, low]) => (
      <i key={y} style={{ height: (low / most) * 100 + '%' }} />
    ))}
    <small>
      People alive, {recent[0][0]} to {recent.at(-1)![0]}
    </small>
  </span>
)
function Found() {
  const seen = useSeen(),
    n = Math.min(total, seen.size)
  return (
    <section className="found" aria-label="What you have opened">
      <p className="display">
        {n} <small>of {total}</small>
      </p>
      <div>
        <p>
          {n
            ? n === total
              ? 'You have opened every event, civilization and object in this atlas.'
              : 'You have opened this many events, civilizations and objects so far. Each of them has a tick beside its name.'
            : 'You have not opened anything yet. Every event, civilization and object you read about gets a tick.'}
        </p>
        <span className="meter" aria-hidden="true">
          <i style={{ width: (n / total) * 100 + '%' }} />
        </span>
        <div className="acts">
          <button className="solid" onClick={surprise}>
            <Icon name="die" />
            Show me something new
          </button>
          {n > 0 && (
            <button className="text" onClick={forget}>
              Clear the ticks
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
export default function Explore({ search }: { search: () => void }) {
  const { works } = useWorks()
  useEffect(() => {
    document.title = 'Explore · Earth Through Time'
    clear()
    veil(1)
    void go(-1500)
    return () => veil(0)
  }, [])
  return (
    <main id="main" tabIndex={-1} className="explore">
      <header className="opening">
        <h1>Explore</h1>
        <button className="ask-for" onClick={search}>
          <Icon name="search" />
          <span>Search for an event, a place or a year</span>
        </button>
      </header>
      <section aria-labelledby="times">
        <h2 id="times" className="hidden">
          Pick a time
        </h2>
        <Posters />
      </section>
      <section className="shelf plate" aria-labelledby="tours">
        <header>
          <h2 id="tours">Take a tour</h2>
          <a className="text" href="#/tours">
            All {tours.length + journeys.length} tours
          </a>
        </header>
        <ul className="covers">
          {first.map((id) => (
            <TourCover key={id} t={tours.find((t) => t.id === id)!} />
          ))}
          {['wonders', 'japan', 'planet'].map((id) => (
            <PictureCover
              key={id}
              j={journeys.find((j) => j.id === id)!}
              works={works}
            />
          ))}
        </ul>
      </section>
      <section className="shelf folk" aria-labelledby="folk">
        <header>
          <h2 id="folk">Meet a civilization</h2>
          <a className="text" href="#/people">
            All {profiles.length} civilizations
          </a>
        </header>
        <ul className="outlined">
          {known.map((id) => (
            <li key={id}>
              <a href={'#/profile/' + id}>
                <Outline id={id} />
                <b>{entity(id)!.name}</b>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="rooms plate" aria-label="More to look through">
        <a href="#/pictures">
          <Hung works={works} />
          <h2>Pictures</h2>
          <p>
            {works ? works.length : 'Hundreds of'} objects, buildings and
            photographs, by time, place or colour.
          </p>
        </a>
        <a href="#/compare?tab=places">
          <span className="sign" aria-hidden="true">
            <i>Byzantium</i>
            <i>Constantinople</i>
            <i>Istanbul</i>
          </span>
          <h2>Cities</h2>
          <p>
            {towns} cities, the names they had and who ruled them at each date.
          </p>
        </a>
        <a href="#/numbers">
          <Rows />
          <h2>World in numbers</h2>
          <p>How long people live, what they earn and how they learn.</p>
        </a>
      </section>
      <Found />
      <Foot />
    </main>
  )
}
