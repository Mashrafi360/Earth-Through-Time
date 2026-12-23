# Design

The idea in one line: **every age is painted with materials people had at the time.** The look of the atlas changes as you travel, and the change itself teaches something.

The earlier parchment design is kept in [docs/history](docs/history/DESIGN_SYSTEM_PHASE10.md).

## One planet

A single globe stays on stage. Scenes do not own it. They ask the director (`src/app/director.ts`) to turn it, repaint it, light a country or step it aside. Moving between pages feels like moving a camera, never like loading a page.

- `go(year, from)` changes the survey. The new age spreads out from a point.
- `pose(view)` moves the camera. Anything a move leaves out keeps heading where it was going.
- `dress(year)` changes the page's age without changing the map.
- `veil(0–1)` fades the planet behind full pages, and its paper with it.

The planet stays out of sight until the page has said where it stands, and the year and the traveller wait until it can be seen. So say it as soon as the page is there, with `pose`. The first place is taken at once, and only later ones are flown to.

## Ten ages

`src/time/ages.ts` holds each age: ground, ink, plate, accent, sea, land, washes and material.

| Age | From | Surface |
|---|---|---|
| Egyptian blue | earliest | plaster |
| Fired iron | 1200 BCE | gloss |
| Cinnabar and Han purple | 250 BCE | fresco |
| Lapis and gold | 250 | cloisonné enamel |
| Celadon | 700 | glaze |
| Blue and white | 1300 | porcelain |
| Cochineal | 1500 | engraving |
| Prussian blue | 1710 | aquatint |
| Mauveine | 1856 | lithograph |
| Titanium white | 1950 | offset print |

Each pigment has a date and a source, shown on the Sources page and nowhere else. The names of the ages are for us. A visitor sees the colours, not the labels. **Colour on a historical map only tells neighbours apart.** It never says anything about a people. In World in numbers it shows a number and the scale is always visible.

Lapis and gold is the jewel among them: a sea of polished lapis with flecks of pyrite that glint as the globe turns, land in chased gold, and every realm in coloured glass held by a gold wire. The wire follows the recorded border and nothing else. Where the source calls a frontier uncertain it is fainter, as in every age, and the flecks and clouds in the sea are kept too fine and too soft to read as routes. No surface may be built from squares.

`scripts/palette.mjs` fails if an age's text is hard to read or its painted land looks like bare ground.

## Type

One family, Commissioner, and one lettering for all ages. Until December 2026 each age set its own weight and flare, so 1500 BCE and 1500 CE looked like two different sites. Colour and material tell the ages apart now. Year numerals are the largest thing on screen because time is the subject.

Every kind of text has one size and one weight, set at the top of `src/app/app.css`. Use the names, never a number of your own.

| Name | For |
|---|---|
| `--fine` | credits, dates under small pictures, axes |
| `--small` | second lines, notes, controls |
| `--base` | reading text, names on cards, buttons |
| `--large` | menu, small headings, tour names |
| `--head` | headline on the map, choices |
| `--title` | dates of events |
| `--lede` | the first lines of a page |
| `--card-title`, `--heading`, `--section`, `--poster` | titles, from a card to a whole page |

`--book`, `--strong` and `--bold` are the three weights, `--wght`, `--flar` and `--volm` the lettering of titles, years and dates. A size of its own is allowed only where letters are drawn to fill a space, such as the large years and the name of a society. `tests/type.spec.ts` checks this.

## Layout

- The planet sits right of the year on wide screens and under it on phones.
- A phone on its side is a small, low window, not a phone: words beside the planet, never under it. `phone()` and `stacked()` in `src/app/director.ts` draw the same line as the media queries.
- Words never run over the planet or the year. Where the room depends on the text, the planet measures what the words leave.
- On phones the address bar slides away while someone scrolls. Pages that scroll are laid out for the window with the bar in it: `svh` in styles, `low()` and `settle()` in scripts. The opening and the map follow the window as it is: `dvh`, `useWindow` and `useResize`. Never use `vh`, which is the window without the bar.
- Keep the room of what is still loading: sizes on pictures, `.blank` for a picture whose size is not known yet, and no footer before the page is there.
- Panels slide over the stage. The planet moves aside and stays in view.
- Full-width sections use `--plate` or `--ground` at 99.5% opacity. Fully opaque sections over the canvas can crop it in Chromium.
- Names on the map keep out from under whatever `src/app/covers.ts` lists. Add a new bar, card or button over the map there.
- Class names and names of animations are global, and the styles of a page stay when someone moves on. Limit the rules of one page with `:where(.story)` and the like, and put what two pages share into `src/app/app.css`. Check for an existing name before adding `.top`, `.sheet`, `.world`, `.sources`, `.plate`, `.tools`, `.ask`, `.relic`, `.horizon`, `.stand`, `.pair`, `.blank`, `.over` or `.held`. `tests/looks.spec.ts` compares the pages.
- A `.solid` button moves under the pointer with `transform`. Centre one with `translate`.

## Finding your way

- Three doors: Map, Explore, Play. Everything else is behind one of them and says so with a link back at the top (`src/app/Crumb.tsx`). Do not add a fourth word to the header. Give a new page a place on Explore or Play.
- Beside the doors stand Surprise me, which opens something this reader has not seen, and Search, which also finds pages, games and objects.
- A page shows its best things first and says how many more there are. Long lists open on request.
- Explore and Play are made of posters: a flat sheet in the colours of its time with real objects standing on it (`src/explore/cast.ts` names them). No icons where an object, an outline or a number can stand.
- A link opens a page at its top. Back returns to the same place.
- Seven periods (`src/time/periods.ts`) run through the whole atlas. They are signposts, not claims that every region changed at once.
- The timeline under the map (`src/time/River.tsx`) shows the seven ages. The age in view opens and gives each of its dates the same room. The others fold to a short line. The date is always written over the marker, also when the map is close, flat or beside a panel. While a finger drags, the line holds still, and it opens the new age afterwards.
- A card always has something to look at. Where no fitting picture exists it shows a dotted map with the place marked (`src/time/Dots.tsx`), never a picture that only looks right.
- An event is always one click away: a dot on the globe, the headline beside the year, the list behind it, the page of its time, a tour, a story or search. It opens in the same panel each time, with Previous and Next in reach.
- A first visit shows one hint on the globe. It goes away for good once someone has turned the globe or opened something.
- Everything else about the map waits behind one button, Map tools. Do not put a new control beside the globe.
- Names of places come before names of events when both want the same spot on the map.
- A picture beside an event says what it is and when it was made right below it, so a later picture is never taken for a view of the event.

## The opening

The first page is a poster that moves (`src/world/Opening.tsx`). The same globe stands close, so its edge is a horizon at a little under half the height. The year is set behind it and rises like a sun. Someone small crosses the edge of the Earth in front of it: a Nile boat, a camel, a train, a satellite.

- Three things to do: Start exploring, pick an age, pause. A click anywhere else starts the map, and on touch screens a sideways swipe turns to the next age. Keep it to that.
- Nothing else to read. No object, no label, no names on the map, no second sentence. The empty sky is part of the picture.
- The travellers (`src/world/Traveller.tsx`) are drawings and make no claim, so they have no name and no date. There are fourteen, one for each scene in `src/world/scenes.ts`. Each is at most a sixth of the width of the window and keeps moving, so it never covers a figure of the year for long.
- They wear only the accent and the ink of their age. An outline in the colour of the page keeps them clear of the year. Draw a new one on a sheet of 160 by 110, facing right, standing on the line at 100.
- They ride on the same circle as the edge of the globe (`brim()` in `src/world/seat.ts`) and on the sheet behind it, so they rise and sink behind the Earth together with the year. Pause stops them. With reduced motion they stand still in the middle.
- The year must stay readable. On tall windows it stands higher, because small figures cannot hide much of themselves.
- White words stand on a dark shade over the near side of the Earth, so they can be read over any land.
- `src/world/seat.ts` says where the globe stands, here and on the map. The media queries in `src/world/world.css` draw the same lines between wide, tall and low windows. Change them together.
- The next turn waits until the Earth has arrived. On slow hardware the globe rests between turns, because it is sharper at rest.
- Without WebGL the flat map lies in the lower half and its upper edge is the horizon.

## The map

The globe has the middle of the page to itself. A small year and one headline stand in the upper left corner, one object on the right, the timeline below. Their boxes may reach into the corners that the round globe leaves free, never over the globe. `rest()` finds the largest globe that fits between them. `tests/clear.ts` checks that no two words or pictures touch.

## Playing history

- History plays event by event, not map by map (`src/world/beats.ts`). The globe turns to the place, a card (`src/world/Teller.tsx`) gives the exact date and the title, and after about four seconds it goes on. A map tells at most four events. The others are marked as an aside in `research/moments.txt` and wait in the list.
- One thing at a time. The shelf, the hint, the headline and the marks are gone while it plays and come back with a pause.
- The large year is the year of the event. If the map has another date, that date stands under it. Never let one pass for the other.
- The card opens the page of the event. Pointing at it holds the clock. A hand on the globe pauses. The timeline and the arrows move the story along without stopping it. The space bar plays and pauses.
- With reduced motion the globe is simply there. The cards keep their pace.

## Things of the time

The front page shows what the atlas holds instead of naming its sources. One real object made around the date stands beside the globe, and dots or a swipe lead to up to four others (`src/world/Finds.tsx`).

- They are the things people know a time by, or should: what it invented, wrote, built and believed. The best known comes first, because it is the one that shows. Fame alone is not enough. Each date mixes parts of the world where free pictures allow it.
- A model or type that was made for years says so in its date (“2011 model”). A copy, a test unit or a later portrait says so in its text.
- On a wide window it stands at the right, on a tall one in the upper right corner. It leaves when the map is close or a panel is open.
- Each has a plain short name and its own date. It never takes the date of the map.
- Opening one turns the globe to the part of the world it comes from. Nothing is marked there, because the museums often name only a country.
- They change with the date. While history plays they make room for its events.
- Sources, licences and links to data sets stay off the front page. They are one click away, under "How the maps were made" in the list of places, at the foot of the other pages and on the Sources page.

## Games

Four short games live in `src/play`. They are for fun and they also teach.

- Every question and answer comes from the atlas. Nothing is made up to fill a game.
- A question must be fair. Names that would answer it are hidden. Pairs that a flat outline or a thin map would misjudge stay out. The date of the map is always shown, unless the date is the question.
- After each answer the game says what is true, how far off the guess was and where to read more. A wrong answer is never mocked.
- The last page lists everything that came up, with links.
- No clock, no account, no ads. The best result is kept in this browser only (`src/play/best.ts`).
- Everything works from the keyboard. The globe can be turned with the arrow keys and a button drops the pin in its middle.

## Motion

Motion explains something: which way time moved, where a place is, what changed. The opening plays by itself, can be paused and stops the moment someone starts. Things travel to their new place instead of disappearing and coming back. With reduced motion nothing plays, turns or slides by itself, and changes are immediate. No sound.

On slow hardware the globe lowers its resolution while moving and sharpens when it rests.

## Access

- Everything on the globe is also in a list, a table or a link.
- Words keep full contrast. Pictures may dim.
- Targets are at least 24px. On the chart of civilizations a short life keeps a full-size link, wider than its bar.
- Every loading, empty and failed state says what happened and offers a way on. A small picture that does not come leaves its room empty (`data-gone` in `src/main.tsx`), a large one says so.
- Without WebGL the atlas draws the same surveys on a flat map.

## Words

Short and plain. Say "about" when a date is approximate. Never let a large date claim more than the record does: "15th century" stays a century. `scripts/scenes.mjs` checks this.
