# Design

The idea in one line: **every age is painted with materials people had at the time.** The look of the atlas changes as you travel, and the change itself teaches something.

The earlier parchment design is kept in [docs/history](docs/history/DESIGN_SYSTEM_PHASE10.md).

## One planet

A single globe stays on stage. Scenes do not own it. They ask the director (`src/app/director.ts`) to turn it, repaint it, light a country or step it aside. Moving between pages feels like moving a camera, never like loading a page.

- `go(year, from)` changes the survey. One map melts into the next in about half a second, and the names, the sky and the words beside the globe go with it. Nothing on the globe may grow lighter or lose its sharpness on the way. Only the way from and to the front page spreads out from a point.
- `pose(view)` moves the camera. Anything a move leaves out keeps heading where it was going.
- `dress(year)` changes the page's age without changing the map.
- `veil(0–1)` fades the planet behind full pages, and its paper with it.

The planet stays out of sight until the page has said where it stands, and the year waits until it can be seen. So say it as soon as the page is there, with `pose`. The first place is taken at once, and only later ones are flown to.

## Ten ages

`src/time/ages.ts` holds each age: ground, ink, plate, accent, sea, land, washes and material.

| Age | From | Surface |
|---|---|---|
| Egyptian blue | earliest | plaster |
| Fired iron | 1200 BCE | gloss |
| Cinnabar and Han purple | 250 BCE | fresco |
| Lapis and gold | 250 | wall painting |
| Celadon | 700 | glaze |
| Blue and white | 1300 | porcelain |
| Cochineal | 1500 | engraving |
| Prussian blue | 1710 | aquatint |
| Mauveine | 1856 | lithograph |
| Titanium white | 1950 | offset print |

Each pigment has a date and a source, shown on the Sources page and nowhere else. The names of the ages are for us. A visitor sees the colours, not the labels. **Colour on a historical map only tells neighbours apart.** It never says anything about a people. In World in numbers it shows a number and the scale is always visible.

These full colours belong to the Earth on the front page, where ten of them shine side by side. As backgrounds of whole pages they were too much.

## One night

Behind the front page the atlas lies in one night, the sky of the front page (`src/time/rooms.ts`). The map, the Library, Play and Surprise me can follow each other in any order, and the light never jumps.

- **The ground** is the night of the front page, with cream words. On the map it takes a breath of its age, one tenth of that age's deep colour. On every other page it is the same everywhere.
- **A light for each age** (`accent`): sky blue, clay, rose, amber, jade, cobalt, pink, steel blue, lilac and, for the time of screens, an electric violet. It writes the year, marks the timeline, falls on whatever is on show (`--lamp` on cards and finds) and fills outlines and bars. Not more than that.
- **Gold leads on**: the main button, the chosen tab and the chosen filter (`--gold`), on every page. On the planet it marks events and what was chosen.
- **The planet shines**: ivory land, eight soft washes shared by all maps, one deep sea that leans a little towards the age, and blue air round the globe (`airFragment`). The same wash on two maps means nothing.
- **The stars** of the front page stay behind the map, faint and still (`src/world/Sky.tsx`).
- **Panels and sheets** (`plate`) are the same night as the page, a breath nearer to the light. In a panel the date is small and gold above the title, and the way on to the next one is a quiet row with an arrow. A gold fill is for one button.
- Things on show stand in their own light, with room around them. No bands, no shelves, no stripes, no full sheets of colour.
- Outlines of civilizations are parchment, all of them alike.
- Things to press are panes of light with a thin edge (`--pane`, `--lit`, `--edge`). No grey boxes.
- `hall` is for pages about no age in particular: the Library, Play, a wrong address. Its lamp is gold.
- `roomOf` gives the right colours for the page that asks: `rooms` for the map, `nights` for the others.

### From one page to another

- The words at the top never move. The old page goes within a fifth of a second and the new one rises out of the same night (`src/app/pass.ts`, the movement is in `app.css`).
- The map lies nearer than the pages. It grows a little and goes by on the way out, and settles back into its place on the way in.
- Only a new page moves like this. A step, a filter or a panel does not, and neither does a swipe back, which the phone has moved already.
- Older browsers and readers who ask for less movement get the page at once.

`scripts/palette.mjs` fails if text in an age or a room is hard to read, if painted land looks like bare ground, or if the first colours in `index.html` and `app.css` differ from those in `rooms.ts`.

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
- On phones the address bar slides away while someone scrolls. Pages that scroll are laid out for the window with the bar in it: `svh` in styles, `low()` and `settle()` in scripts. The front page and the map follow the window as it is: `dvh`, `useWindow` and `useResize`. Never use `vh`, which is the window without the bar.
- Keep the room of what is still loading: sizes on pictures, `.blank` for a picture whose size is not known yet, and no footer before the page is there.
- Panels slide over the stage. The planet moves aside and stays in view.
- Full-width sections use `--plate` or `--ground` at 99.5% opacity. Fully opaque sections over the canvas can crop it in Chromium.
- Names on the map keep out from under whatever `src/app/covers.ts` lists. Add a new bar, card or button over the map there.
- Class names, custom properties (`--name`) and names of animations are global, and the styles of a page stay when someone moves on. Limit the rules of one page with `:where(.story)` and the like, and put what two pages share into `src/app/app.css`. Check for an existing name before adding `.top`, `.sheet`, `.world`, `.sources`, `.plate`, `.tools`, `.ask`, `.relic`, `.horizon`, `.stand`, `.pair`, `.blank`, `.over` or `.held`. `tests/looks.spec.ts` compares the pages.
- Only the map puts on the colours of its date at once. Any other page begins in the hall and changes once to its own (`suit` and `useCover` in `src/app/director.ts`), so the colour of a map never flashes by.
- Write `:hover` as usual. `vite.config.ts` keeps every such rule to pointers that really hover, so nothing stays lit after a tap on a phone.
- A `.solid` button moves under the pointer with `transform`. Centre one with `translate`.

## Finding your way

- Three doors: Map, Library, Play. Everything else is behind one of them and says so with a link back at the top (`src/app/Crumb.tsx`). Do not add a fourth word to the header. Give a new page a place in the Library or on Play.
- No two doors or buttons share a word unless they lead to the same place. The button on the front page says Open the map, because it opens what Map in the menu opens. “Explore” names no door: it fits everything here.
- The Library is five pages under one row of words: Times, Civilizations, Tours, Pictures and Compare (`src/explore/Frame.tsx`). The word of the page is lit and is its title. A sixth word would not fit a phone. All five and Play stand in the hall, so the objects, outlines and pictures carry the colour. Times is seven nights under one sky of real stars (`src/explore/Night.tsx`): each time is a view of a place, lit the way that time lit the dark. No frames, no arches and no objects. Four and three stand in a row on a desktop, one and three pairs on a tablet, one after the other on a phone. The page of a time opens with the same view and says what it shows. The views are drawings, and the page says that too.
- One page, one kind of thing. Where there is more than fits, a row of choices under the words shows one part at a time and keeps it in the address. The first choice is the best of all, picked by hand, and the last one is everything.
- What fits on one screen stays on one screen: the seven times, the six ways to compare, the games, a question and a surprise. Only the smallest phones and phones on their side scroll there.
- No introductions above a page. A tile says in one line what is behind it.
- Beside the doors stand Surprise me (see below) and Search, which also finds pages, games and objects.
- A page shows its best things first and says how many more there are. Long lists open on request.
- A guided tour is a relief map with a gold light at every stop (`scripts/charts.mjs` makes the maps). All land has one bronze. Each map looks at the Earth from the side that suits its tour, so no two are alike. No lines between the stops: they had to be explained. A tour in pictures shows one of its pictures.
- Pictures of a game are lit cards with real objects standing in the light of their age. No icons where an object, an outline or a number can stand. Where the outline of a people says little, something they made stands there (`src/explore/shapes.ts`).
- A link opens a page at its top. Back returns to the same place.
- Seven periods (`src/time/periods.ts`) run through the whole atlas. They are signposts, not claims that every region changed at once.
- The timeline under the map (`src/time/River.tsx`) shows the seven ages. The age in view opens and gives each of its dates the same room. The others fold to a short line. The line of the age in view has its colour. A phone has no room for seven ages, so there the dates are a tape with their years written on them, and the names of the ages slide below. 3000 BCE stands at the start of the screen, under the large year, and Today at its end. From there the mark moves to the middle over the first few dates and stays there, while the tape slides past it. At both ends the line runs on to the edge of the screen. A finger pulls or flicks it, and a tap on a date or a name goes there. The date is always written over the marker, also when the map is close, flat or beside a panel. While a finger drags, the line holds still, and it opens the new age afterwards.
- A card always has something to look at. Where no fitting picture exists it shows a dotted map with the place marked (`src/time/Dots.tsx`), never a picture that only looks right.
- The first sentence about a civilization says why it matters, in words a person of twelve knows. Two sentences are enough, about 210 letters, and every claim has a source.
- “Read more” leads to a page to read (`src/story/Reading.tsx`), for a civilization or an event. One column of about 70 letters a line in ordinary text, dark and still, with no planet, no large print and nothing that slides over the words. It begins with what matters most. On a wide screen the facts and the list of parts stand beside the text, on a phone they fold up above it. The parts have the same names and the same order on every page. A label that says “Read more” is always the button itself, never a heading over another link.
- Search puts the most important match first: a story, then an event, an object, a picture, and last a name that only stands on a map. Texts are searched only where few names fit. A mended spelling is always named above the results.
- An event is always one click away: a dot on the globe, the headline beside the year, the list behind it, the page of its time, a tour, a story or search. It opens in the same panel each time, with Previous and Next in reach.
- The title of an event says who did what, in words a person of twelve knows, and shows why it mattered: “After a bloody war, Ashoka chooses peace”, not “Ashoka regrets a war”. It is one plain sentence in the present, at most 44 characters on the map and 64 in a story. It never says more than its sources, gives no year, and names a group or a ruler that readers may not know together with what they did. Another name people search by goes into `known` in `src/app/Search.tsx`.
- Where one person stands at the centre of an event, the title names them: “Shah Jahan builds the Taj Mahal for Mumtaz”, not “A grieving emperor completes the Taj Mahal”. Where many people did it, they keep the title: “Haiti’s enslaved people win their freedom”.
- The name of the Prophet is always written Muhammad (Pbuh), in titles, texts and names of sources. Other people with the same name stay as they are. `tests/eras.spec.ts` checks it.
- Every year after 1 BCE is written with CE, on labels, in sentences and beside objects and pictures: 1400 CE, 29 May 1453 CE. A range carries it once, at its end: 1299 – 1922 CE. `format`, `inEra` and `told` in `src/dates.ts` do this, with a hard space so that the era never stands alone on a line, and records stay stored as their museum printed them. Names of sources, their editions and the day a text was reviewed stay as they are. `tests/eras.spec.ts` checks it.
- A date that stands alone begins with a capital, “About 1648 CE”, and has none inside a sentence. `alone` and `within` in `src/dates.ts` do this. The short “c.” stays small.
- Our own texts use British spelling: colour, centre, organised. “Civilization” is the one exception. Names and records from others stay as printed, and only their quotes and dashes are set like ours.
- The text under a title does not repeat it. In one or two plain sentences it adds what the title leaves out: how it happened, what followed for people, or what is not known. “Perhaps”, “by tradition” and “still debated” stay where the sources say so.
- `lead` in `research/moments.txt` marks the event that stands beside its map when that is not the first one.
- A first visit shows one hint on the globe. It goes away for good once someone has turned the globe or opened something.
- Everything else about the map waits behind one button, Map tools. Do not put a new control beside the globe.
- Names of places come before names of events when both want the same spot on the map.
- A picture beside an event says what it is and when it was made right below it, so a later picture is never taken for a view of the event.

## The front page

A poster that turns (`src/world/Opening.tsx`). The name of the atlas stands in large letters. Below it one whole Earth, larger than anything else on the page, floats in the night and carries every age at once, in slices from pole to pole. A thin golden ring goes round it with the years on it. The sign of the site is a small picture of it.

- Each slice is the real survey of its own date in the colours of its own age, and a small tag on the ring names that date. All slices are equally wide, so no year is squeezed out. `src/world/slices.ts` says which date lies where. A slice shows its borders as they are in that survey, cut at the slice's edge. Never move or join them.
- One name, one line, one button, and room around them. No play button, no timeline, no object, no traveller, no list. If something new wants to be there, it belongs on another page.
- Whatever is touched opens. A click on a slice leads to the map of its date, which spreads from that spot. The wheel, two fingers and a swipe upwards do the same. Open the map begins at the first map, 3000 BCE.
- A hand spins the Earth, but only sideways: the pole stays near the upper edge of the globe, where all the slices meet.
- It turns by itself, slowly and eastward, so later dates come round. It stands still with reduced motion and on hardware that cannot keep the picture sharp. That is judged again once the last survey is painted, because every device is slow until then.
- The surveys come one after another and are painted as they arrive. A slice whose survey does not come stays bare and has no tag, and the page says so.
- Nothing covers the name, neither the Earth nor its shadow. `tests/looks.spec.ts` measures it. Upright pages set the name in three lines, wide ones in one.
- The Earth comes first, then the name. It is always whole and leaves the night around it free. `earth()` and `orbit()` in `src/world/seat.ts` say how large it and its ring are.
- A year goes round on the ring beside its slice, smaller towards the back. It is hidden behind the Earth, at the edge of a phone and where it would touch a nearer year.
- The stars are real (`src/world/stars.json`), every one down to magnitude 5 in its true place, as the camera sees them behind the Earth. They stand still while the Earth turns. Never add one for looks. Leave out those that fall between small letters.
- Its colours (`cover` in `src/time/ages.ts`) belong to no age: a night sky, so that ten sets of colours can shine in front of it.
- The keyboard goes from tag to tag, and the Earth turns to each.
- `src/world/seat.ts` says where the globe stands, here and on the map. The media queries in `src/world/world.css` draw the same lines between wide, tall and low windows. Change them together.
- Without WebGL the flat map carries the same slices.

## The map

The globe has the middle of the page to itself. A small year and one headline stand in the upper left corner, one object on the right, the timeline below. Their boxes may reach into the corners that the round globe leaves free, never over the globe. `rest()` finds the largest globe that fits between them. `tests/clear.ts` checks that no two words or pictures touch.

## Playing history

- History plays event by event, not map by map (`src/world/beats.ts`). The globe turns to the place, a card (`src/world/Teller.tsx`) gives the exact date and the title, and after about four seconds it goes on. A map tells at most four events. The others are marked as an aside in `research/moments.txt` and wait in the list.
- One thing at a time. The shelf, the hint, the headline and the marks are gone while it plays and come back with a pause.
- The large year is the year of the event. If the map has another date, that date stands under it. Never let one pass for the other.
- The card opens the page of the event. Pointing at it holds the clock. A hand on the globe pauses. The timeline and the arrows move the story along without stopping it. The space bar plays and pauses.
- With reduced motion the globe is simply there. The cards keep their pace.

## Things of the time

The map shows what the atlas holds instead of naming its sources. One real object made around the date stands beside the globe, and dots or a swipe lead to up to four others (`src/world/Finds.tsx`).

- They are the things people know a time by, or should: what it invented, wrote, built and believed. The best known comes first, because it is the one that shows. Fame alone is not enough. Each date mixes parts of the world where free pictures allow it.
- A model or type that was made for years says so in its date (“2011 model”). A copy, a test unit or a later portrait says so in its text.
- On a wide window it stands at the right, on a tall one in the upper right corner. It leaves when the map is close or a panel is open.
- Each has a plain short name and its own date. It never takes the date of the map.
- Opening one turns the globe to the part of the world it comes from. Nothing is marked there, because the museums often name only a country.
- They change with the date. While history plays they make room for its events.
- Sources, licences and links to data sets stay off the front page and the map. They are one click away, under "How the maps were made" in the list of places, at the foot of the other pages and on the Sources page.

## Surprise me

One click, one thing, one screen (`src/surprise`). An event, an object or a people stands under a lamp in the room of its own time: its picture on one side, its date, name and short story on the other, the sources below. The button for the next one stays in the same place, so it can be pressed again and again. The arrow key and a swipe do the same.

- It gives what this reader has not seen first. On the day of an event that event comes first.
- An event without a picture shows its place on a dotted map, never a picture that only looks right.
- A count says how many of all of them have been found. It is kept in this browser and can start over.

## Games

Today's five and four short games live in `src/play`. They are for fun and they also teach. Play holds games only. Whatever shows something without asking belongs on Compare.

- Today's five is one question of each kind a day, the same for everybody (`src/play/daily.ts`). It is dealt by rules from the records, not written by hand. The answers are far enough apart to be told apart, nearby times come first among the wrong ones, and `tests/daily.spec.ts` deals three years of days to check it. After an answer the page puts on the colours of the time it was about.

- Every question and answer comes from the atlas. Nothing is made up to fill a game.
- A question must be fair. Names that would answer it are hidden. Pairs that a flat outline or a thin map would misjudge stay out. The date of the map is always shown, unless the date is the question.
- After each answer the game says what is true, how far off the guess was and where to read more. A wrong answer is never mocked.
- The last page lists everything that came up, with links.
- No clock, no account, no ads. The best result, today's answers and the days in a row are kept in this browser only (`src/play/best.ts`, `diary.ts`). A missed day is not mentioned.
- Everything works from the keyboard. The globe can be turned with the arrow keys and a button drops the pin in its middle.

## Motion

Motion explains something: which way time moved, where a place is, what changed. On the front page the Earth turns by itself until someone touches it. Things travel to their new place instead of disappearing and coming back. With reduced motion nothing plays, turns or slides by itself, and changes are immediate. No sound.

On slow hardware the globe gives up some sharpness and its finest grain while it moves, and gets both back when it rests. It takes at most a few steps, never falls below one point of the picture for one of the page on a sharp screen, and does not go up and down (`judge()` in `src/planet/engine.ts`). A globe that keeps changing its sharpness looks broken. If it is still slow then, the front page shows a still globe.

## Access

- Everything on the globe is also in a list, a table or a link.
- Words keep full contrast. Pictures may dim.
- Targets are at least 24px. On the chart of civilizations a short life keeps a full-size link, wider than its bar.
- Every loading, empty and failed state says what happened and offers a way on. A small picture that does not come leaves its room empty (`data-gone` in `src/main.tsx`), a large one says so.
- Without WebGL the atlas draws the same surveys on a flat map.

## Words

Short and plain. Say "about" when a date is approximate. Never let a large date claim more than the record does: "15th century" stays a century. `scripts/scenes.mjs` checks this.
