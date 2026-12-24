import { useEffect, useRef } from 'react'
import { clear, go, pose, suit, wear } from '../app/director'
import { Foot } from '../app/Foot'
import { low, useSize } from '../app/size'
import { at } from '../app/route'
import type { View } from '../planet/camera'
import { ages, until } from '../time/ages'
import { inEra } from '../dates'
import { say, survey } from '../time/words'
import { bar, settle, tall } from '../world/seat'
import cover from './cover.json'
import './about.css'

const HERE = 1200
type Source = [name: string, url: string, gives: string, terms: string]
const sources: [string, Source[]][] = [
  [
    'Borders',
    [
      [
        'Cliopatria',
        'https://github.com/Seshat-Global-History-Databank/cliopatria',
        '3000 BCE to 1860 CE. Estimated extents of selected polities, gathered by the Seshat databank. Bennett and others, 2025.',
        'CC BY 4.0',
      ],
      [
        'CShapes 2.0',
        'https://icr.ethz.ch/data/cshapes/',
        '1886 to 2019 CE. States and dependencies on 1 January of each mapped year. Schvitz, Rüegger, Girardin, Cederman, Weidmann and Gleditsch, 2022.',
        'CC BY-NC-SA 4.0',
      ],
      [
        'Natural Earth 5.1.1',
        'https://www.naturalearthdata.com/',
        'Today’s countries and territories, coasts, rivers, lakes and glaciers.',
        'Public domain',
      ],
    ],
  ],
  [
    'Relief',
    [
      [
        'Terrain Tiles',
        'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
        'Mountains and sea floor, from NOAA, USGS and national surveys. The heights are exaggerated so they show at this scale.',
        'Open, credits linked',
      ],
    ],
  ],
  [
    'World in numbers',
    [
      [
        'World Development Indicators',
        'https://datatopics.worldbank.org/world-development-indicators/',
        '22 series from 1960 CE, World Bank, edition of 11 November 2026.',
        'CC BY 4.0',
      ],
      [
        'Maddison Project Database 2023',
        'https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database',
        'Income per person from the year 1. Bolt and van Zanden, prepared by Our World in Data.',
        'CC BY 4.0',
      ],
      [
        'HYDE 3.3 and Gapminder',
        'https://ourworldindata.org/grapher/population',
        'Population before 1950 CE, prepared by Our World in Data.',
        'CC BY 4.0',
      ],
      [
        'Historical Estimates of World Population',
        'https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html',
        'The lowest and highest published totals up to 1950 CE, gathered by the US Census Bureau.',
        'Public domain',
      ],
      [
        'Global Carbon Budget',
        'https://ourworldindata.org/grapher/co-emissions-per-capita',
        'Carbon dioxide per person, prepared by Our World in Data.',
        'CC BY 4.0',
      ],
    ],
  ],
  [
    'Map layers',
    [
      [
        'Ancient World Mapping Center',
        'https://github.com/AWMC/geodata',
        'Roman roads and aqueducts, after the Barrington Atlas. Horne, Moss and contributors, © OpenStreetMap contributors.',
        'ODbL 1.0',
      ],
      [
        'Pleiades',
        'https://pleiades.stoa.org/',
        'Ancient settlements, each linked to its own record and authors.',
        'CC BY 3.0',
      ],
      [
        'Global Power Plant Database 1.3',
        'https://datasets.wri.org/datasets/global-power-plant-database',
        'Power stations, World Resources Institute.',
        'CC BY 4.0',
      ],
      [
        'Population density',
        'https://ourworldindata.org/grapher/population-density',
        'HYDE, Gapminder, United Nations and FAO, prepared by Our World in Data.',
        'CC BY-NC-SA 3.0 IGO',
      ],
    ],
  ],
  [
    'Pictures',
    [
      [
        'Cleveland Museum of Art',
        'https://www.clevelandart.org/open-access',
        'Objects from the open collection.',
        'CC0',
      ],
      [
        'Smithsonian Open Access',
        'https://www.si.edu/openaccess',
        'Objects, portraits and prints from its museums.',
        'CC0',
      ],
      [
        'Wikimedia Commons',
        'https://commons.wikimedia.org/',
        'Photographs and scans. Every picture shows its author and terms when you open it.',
        'Per picture',
      ],
      [
        'The Metropolitan Museum of Art',
        'https://www.metmuseum.org/about-the-met/policies-and-documents/open-access',
        'Famous works of every age, beside the globe, in Pictures and on the pages of civilizations.',
        'CC0',
      ],
      [
        'Photographers on Flickr',
        'https://storage.googleapis.com/openimages/web/index.html',
        'Famous objects in other museums and the machines of our own time, found through Open Images. Each picture names its photographer.',
        'CC BY 2.0',
      ],
      [
        'NASA Earth Observatory',
        'https://earthobservatory.nasa.gov/',
        'Satellite pairs in Then and now, used for teaching.',
        'Editorial use',
      ],
    ],
  ],
  [
    'Type and code',
    [
      [
        'Commissioner',
        'https://github.com/kosbarts/Commissioner',
        'One variable typeface by Kostas Bartsokas. All titles, years and dates share one setting of it.',
        'OFL 1.1',
      ],
      [
        'React and Earcut',
        './runtime-licenses.txt',
        'The planet itself is drawn by code written for this atlas.',
        'MIT and ISC',
      ],
    ],
  ],
]
const limits = [
  [
    'This is a selection',
    'The atlas keeps to events and societies that shaped much of the world, from every inhabited continent. Many others mattered to the people who lived them.',
  ],
  [
    'Bare land was lived on',
    'Where a map has no outline, its source drew none. People, languages and governments were there all the same.',
  ],
  [
    'A line is a guess at an edge',
    'Before 1886 CE most outlines are estimates by modern researchers. Power often faded with distance and did not stop at a line.',
  ],
  [
    'Nothing is drawn between two dates',
    'The planet jumps from one survey to the next. It never invents a border for the years in between.',
  ],
  [
    'Days follow the calendar of their time',
    'An event has a day where the sources agree on one. Days before 15 October 1582 CE are Julian, as history books give them. “About” marks an estimate.',
  ],
  [
    'The land is modern',
    'Coasts, rivers and mountains are today’s. Some have moved, dried up or been dammed since.',
  ],
  [
    'Colour is paint',
    'Colours on historical maps only tell neighbours apart. On the page World in numbers they show a figure.',
  ],
  [
    'Pictures have two dates',
    'A photograph of a temple shows the day it was taken. The age it is filed under is the temple’s.',
  ],
  [
    'The things beside the globe are real',
    'They are museum objects and machines of our own time, cut out of photographs. Each stands next to a date close to when it was made, with its own date below. They are not to scale.',
  ],
]
function Coverage() {
  return (
    <section className="cover plate" aria-labelledby="cover">
      <header>
        <h2 id="cover">How much land has a border on each map</h2>
        <p>
          A full column would be all the world’s land except Antarctica. Pick
          one to open that map.
        </p>
      </header>
      <ol className="columns">
        {(cover as [number, number, number][]).map(([y, n, share], i) => (
          <li
            key={y}
            style={
              {
                '--share': share / 100,
                '--i': i,
              } as React.CSSProperties
            }
          >
            <a
              href={at(y)}
              aria-label={`${say(y)} ${share}% of land, ${n} ${n === 1 ? 'area' : 'areas'}, ${survey(y).source}`}
            >
              <span className="fill" />
              <span className="row" aria-hidden="true">
                <b>{say(y)}</b> <i />
                {share}%
              </span>
              <span className="read">
                <b>{say(y)}</b>
                {share}% of land, {n} {n === 1 ? 'area' : 'areas'}
                <small>{survey(y).source}</small>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <div className="marks" aria-hidden="true">
        {(cover as [number, number, number][]).map(([y], i) =>
          [-500, 1, 800, 1400, 1700, 1886].includes(y) ||
          !i ||
          i === cover.length - 1 ? (
            <span key={y} style={{ '--n': i } as React.CSSProperties}>
              {say(y)}
            </span>
          ) : null,
        )}
      </div>
      <p className="gloss">
        Maps before 1886 CE keep the largest and best known polities of each
        date and leave smaller ones out, so they stay readable. From 1886 CE a
        survey of the whole world takes over.
      </p>
    </section>
  )
}
// The planet stands beside the words. On upright screens it rises below them.
function clearOf(words: HTMLElement): Partial<View> {
  const all = [...words.children].map((e) => e.getBoundingClientRect()),
    w = innerWidth,
    h = low(),
    seat = (x: number, y: number, r: number) =>
      settle({
        x: x / w - 0.5,
        y: y / h - 0.5,
        fit: r / (0.41 * Math.min(w, h)),
      })
  if (tall()) {
    const top = Math.max(...all.map((e) => e.bottom)) + scrollY + 18,
      r = Math.max(70, Math.min(w * 0.46, (h - top) * 0.62))
    return seat(w / 2, top + r, r)
  }
  const left = Math.max(...all.map((e) => e.right)) + 24,
    top = bar('--top') - 4,
    r = Math.max(60, Math.min((w - left - 14) / 2, (h - top - 14) / 2))
  return seat(Math.max(left + r, (left + w) / 2), (top + h - 14) / 2, r)
}
export default function About() {
  useEffect(() => {
    document.title = 'Sources and methods · Earth Through Time'
    clear()
    suit(HERE)
    void go(HERE)
    return clear
  }, [])
  const size = useSize(),
    head = useRef<HTMLElement>(null)
  useEffect(() => {
    void pose(
      {
        lon: 62,
        lat: 26,
        zoom: 1,
        tilt: 0,
        flat: 0,
        ...clearOf(head.current!),
      },
      1500,
    )
  }, [size])
  return (
    <main id="main" tabIndex={-1} className="about">
      <header className="opening" ref={head}>
        <h1>
          Where it
          <br />
          all comes
          <br />
          from
        </h1>
        <p>
          Every outline, number and picture here has a source you can open. This
          page lists them, and what they leave out.
        </p>
        <p className="fine">
          The planet shows {say(HERE)}, from Cliopatria, over modern relief.
        </p>
      </header>
      <Coverage />
      <section className="limits leaf" aria-label="What to keep in mind">
        <ul>
          {limits.map(([t, d]) => (
            <li key={t}>
              <h2>{t}</h2>
              <p>{d}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="paints" aria-labelledby="paints">
        <header className="leaf">
          <h2 id="paints">Painted with what people had</h2>
          <p>
            On the front page the Earth wears ten ages, each in colours that
            were made or prized at the time. On the pages behind it, one deep
            colour marks each age. Shades on a screen are a likeness, picked by
            eye.
          </p>
        </header>
        {ages.map((a) => (
          <article key={a.id} style={wear(a.from)}>
            <h3>
              {a.name}
              <small>
                {a.from <= -3000 ? 'Until' : say(a.from)}
                {until(a) === undefined
                  ? ' to now'
                  : a.from <= -3000
                    ? ' ' + say(until(a)!)
                    : ' to ' + say(until(a)!)}
              </small>
            </h3>
            <ul>
              {a.pigments.map((p) => (
                <li key={p.name}>
                  <i style={{ background: p.hex }} />
                  <h4>
                    <a href={p.ref}>{p.name}</a>
                  </h4>
                  <p className="date">{inEra(p.date)}</p>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <section className="origins leaf" aria-labelledby="sources">
        <h2 id="sources">Sources</h2>
        {sources.map(([t, list]) => (
          <div key={t}>
            <h3>{t}</h3>
            <ul>
              {list.map(([n, u, d, l]) => (
                <li key={n}>
                  <a href={u}>{n}</a>
                  <p>{d}</p>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h3>Words</h3>
          <p>
            The events and stories are short summaries written for this atlas.
            Each one links the pages it was written from or checked against,
            often Wikipedia, UNESCO, museums or World History Encyclopedia.
          </p>
        </div>
        <div>
          <h3>Sharing</h3>
          <p>
            Some of the maps may not be used to make money, and copies must keep
            the same terms. That covers this atlas as a whole. The full notices
            travel with the files:{' '}
            {[
              'history',
              'maps',
              'layers',
              'series',
              'visual',
              'pairs',
              'library',
              'planet',
              'stars',
              'ground',
            ].map((n, i) => (
              <span key={n}>
                {i ? ', ' : ''}
                <a href={`./${n}/NOTICE.txt`}>{n}</a>
              </span>
            ))}
            .
          </p>
        </div>
      </section>
      <Foot />
    </main>
  )
}
