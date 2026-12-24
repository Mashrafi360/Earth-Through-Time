# Earth Through Time

Five thousand years of changing powers on one globe, painted on the front page in the pigments each age had to hand.

An interactive atlas for curious people and visual learners. It is built with React, TypeScript and Vite, and a globe written for this project in WebGL. There is no account, no key and no server to run. The published site counts its visits with Vercel Web Analytics, which sets no cookies. A copy of your own counts nothing.

## Start

Install Node 24, then run these in this folder.

```sh
npm ci
npm run dev
```

Open the address Vite prints. For the finished build run `npm run build` and then `npm run preview`.

## Look around

| Place | Address | What it does |
|---|---|---|
| Map | `#/` | The front page shows ten dates at once, as slices of one Earth among real stars. Touch a slice to open its map, spin the Earth, or press Open the map. The map has 48 dates. Choose a date, a country, an event or an object. Map tools holds the flat map, the layers and the list of places. |
| Library | `#/explore` | Seven times in history, each with things people made. Civilizations, Tours, Pictures and Compare are one word away on every page of the Library. |
| A time | `#/time/medieval` | What people made, what happened and who was there, for each of the seven times. |
| Tours | `#/tours` | 17 guided tours on the globe and 13 in pictures. |
| Civilizations | `#/people` | 74 empires, kingdoms and countries by region, and all their lifetimes on one chart. The first twelve are the best known. |
| Pictures | `#/pictures` | Objects, buildings and photographs arranged by time, place, subject or colour, with 24 highlights first. |
| Compare | `#/compare` | Two photographs of one place, two dates on one map, two civilizations, every empire at one scale, everyone alive as dots, and the world in numbers. |
| Cities | `#/compare?tab=places` | One city through its names and rulers. |
| World in numbers | `#/numbers` | 25 measures painted onto the globe, with every published figure in a table. |
| Play | `#/play` | Five new questions every day and four games, all made from the atlas. |
| Surprise me | the die at the top | One event, object or people at a time on a page of its own, unseen ones first. |
| Sources | `#/about` | Where everything comes from and what the atlas cannot show. |

What you have opened, your best scores and your answers of the day stay in your own browser.

Each society has its own page, such as `#/profile/mali`. So has each event, such as `#/event/plague`. Any year works in the address. `#/at/1234` opens the closest survey and says which one it is. Events and objects have addresses on the map too, such as `#/at/1500?event=columbus`. Addresses from earlier versions still open.

**Keys.** `/` searches. With the globe in focus, arrows turn it, `+` and `−` zoom and `0` resets. With the timeline in focus, arrows step through surveys and Home and End jump to the ends. Escape closes what is open.

**Good first stops.** [Mali](http://localhost:5173/#/profile/mali), [1914 beside 1925](http://localhost:5173/#/compare?tab=maps&x=1914&y=1925), [Roman roads at 117](http://localhost:5173/#/at/117), [life expectancy](http://localhost:5173/#/numbers) and [Memory beyond words](http://localhost:5173/#/tours?path=records). These use the development address.

## Check it

```sh
npm run typecheck
npm run lint
npm run coverage   # data, borders, colours, dates and links
npm run build
npm test           # needs the build and a Chromium
```

Set `CHROMIUM_PATH` to use a Chromium you already have, or run `npx playwright install chromium` first. `bash scripts/check.sh` runs everything and writes logs to `evidence/`.

## Rights

**This atlas as a whole is for noncommercial use.** Borders from 1886 to 2019 come from CShapes, whose licence is [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Other sources have their own terms. Keep the notices in `public/` with any copy and read [SOURCES.md](SOURCES.md) before sharing.

## Find your way in the code

| Folder | Holds |
|---|---|
| `src/planet` | The globe: engine, shaders, camera, lettering, paper texture and the flat map used where WebGL is missing |
| `src/app` | The stage, the director that scenes use to move the planet, addresses, header, search and Surprise me |
| `src/time` | The ten ages, the timeline and its scale |
| `src/world`, `explore`, `story`, `journeys`, `gallery`, `compare`, `measure`, `play`, `surprise`, `about` | One folder per scene |
| `src/data`, `library`, `studies`, `discover`, `visual`, `layers` | Records and the code that reads them |
| `public` | Maps, series, pictures and their notices |
| `scripts` | Imports and checks |
| `research` | Source inventories |
| `docs` | Data guides and the history of the project |

Read [AGENTS.md](AGENTS.md) for the rules, [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the look, [DATA_ARCHITECTURE.md](DATA_ARCHITECTURE.md) for the data and [ROADMAP.md](ROADMAP.md) for what is done and what is not.
