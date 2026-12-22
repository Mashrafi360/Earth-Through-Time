# Earth Through Time

Five thousand years of changing powers on one globe, painted in the pigments each age had to hand.

An interactive atlas for curious people and visual learners. It is built with React, TypeScript and Vite, and a globe written for this project in WebGL. There is no account, no key, no tracking and no server to run.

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
| Map | `#/` | One globe and 48 dates, with the famous and important objects of each time beside it. Choose a date, a country, an event or an object, take a guided tour, or unroll the globe into a flat map. |
| Timeline | `#/ages` | 108 turning points and 74 civilizations in seven periods, then everyone alive as dots and every polity drawn at one scale. |
| Stories | `#/discover` | 17 guided tours of the map and 13 picture journeys. |
| Gallery | `#/archive` | Pictures arranged by time, place or colour. |
| Compare | `#/compare` | Two dates on one map, two photographs, two societies, or one city through time. |
| Data | `#/study` | 25 measures painted onto the globe, with every published figure in a table. |
| Sources | `#/about` | Where everything comes from and what the atlas cannot show. |

Each society has its own page, such as `#/profile/mali`. Any year works in the address. `#/at/1234` opens the closest survey and says which one it is. Each event has an address too, such as `#/at/1500?event=columbus`.

**Keys.** `/` searches. With the globe in focus, arrows turn it, `+` and `−` zoom and `0` resets. With the timeline in focus, arrows step through surveys and Home and End jump to the ends. Escape closes what is open.

**Good first stops.** [Mali](http://localhost:5173/#/profile/mali), [1914 beside 1925](http://localhost:5173/#/compare?tab=maps&x=1914&y=1925), [Roman roads at 117](http://localhost:5173/#/at/117), [life expectancy](http://localhost:5173/#/study) and [Memory beyond words](http://localhost:5173/#/discover?path=records). These use the development address.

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
| `src/app` | The stage, the director that scenes use to move the planet, addresses, menu and search |
| `src/time` | The ten ages, the timeline and its scale |
| `src/world`, `ages`, `story`, `journeys`, `gallery`, `compare`, `measure`, `about` | One folder per scene |
| `src/data`, `library`, `studies`, `discover`, `visual`, `layers` | Records and the code that reads them |
| `public` | Maps, series, pictures and their notices |
| `scripts` | Imports and checks |
| `research` | Source inventories |
| `docs` | Data guides and the history of the project |

Read [AGENTS.md](AGENTS.md) for the rules, [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the look, [DATA_ARCHITECTURE.md](DATA_ARCHITECTURE.md) for the data and [ROADMAP.md](ROADMAP.md) for what is done and what is not.
