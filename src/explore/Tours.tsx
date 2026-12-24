import { useCover } from '../app/director'
import { note, useRoute } from '../app/route'
import { journeys } from '../discover/routes'
import { tour } from '../time/moments'
import { useWorks } from '../world/art'
import { PictureCover, TourCover } from './Covers'
import { Choices, Hall } from './Frame'
import './explore.css'

// Every tour of the globe is on one of these shelves.
const shelves: Record<string, string[]> = {
  history: [
    'big',
    'cities',
    'rome',
    'oceans',
    'revolutions',
    'wars',
    'coldwar',
    'freedom',
  ],
  ideas: ['words', 'science', 'ideas', 'rights'],
  places: ['africa', 'americas', 'china', 'southasia', 'asia'],
}
const views = [
  ['history', 'Great events'],
  ['ideas', 'Ideas'],
  ['places', 'Around the world'],
  ['pictures', 'In pictures'],
] as const
export default function Tours() {
  const { query } = useRoute(),
    { works } = useWorks(),
    asked = query.get('on'),
    view = views.find(([k]) => k === asked)?.[0] ?? 'history'
  useCover('Tours', 'hall')
  return (
    <Hall
      here="Tours"
      choices={
        <Choices
          label="Kinds of tours"
          list={views}
          now={view}
          pick={(k) => note('#/tours' + (k === 'history' ? '' : '?on=' + k))}
        />
      }
      after={
        view !== 'pictures' && (
          <p className="shown-here">
            A gold line joins the stops of a tour in their order, from the large
            dot on. It is no road that people took. Mountains, coasts and rivers
            are those of today.
          </p>
        )
      }
    >
      <ul className="covers come" key={view}>
        {view === 'pictures'
          ? journeys.map((j, i) => (
              <PictureCover key={j.id} j={j} works={works} i={i} />
            ))
          : shelves[view].map((id, i) => (
              <TourCover key={id} t={tour(id)!} i={i} />
            ))}
      </ul>
    </Hall>
  )
}
