# Earth Through Time

One Planet. Thousands of Years. Endless Stories.

An interactive atlas built with React, TypeScript and Vite. The full project includes the local map assets. The small review ZIP is for inspection only. See [review](REVIEW_REPORT.md) and [source and rights registry](../../SOURCES.md). Captures are distributed separately in earth-through-time-phase-10-screenshots.zip.

Start on the modern physical map. Choose **Political map** for Natural Earth 5.1.1 (May 2022). Select **1914**, search for **Ottoman Empire**, open its profile and follow the connection to Turkey. Return to the atlas using **Return to map**. Try the directory or open /#/profile/ottoman directly. A new tab starts with fresh map context. In **Map layers**, turn on **Cities & capitals**. Enter **100 CE** to explore Roman-period examples without borders.

**Rights** — Both CShapes series and derived data require attribution, noncommercial use and share-alike distribution under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep the notices in public/history, public/maps and public/library. Natural Earth is public domain, Pleiades is CC BY 3.0 and the Cleveland images used here carry CC0 designations. Read SOURCES.md before sharing.

**Finding your way** — The menu has five sections: Map, Library, Stories, Compare and Data. In the older walkthroughs below, Explore is now Map, Directory and Archive are in Library, Discover is Stories, and World and Indicators are in Data. Direct links are unchanged.

## Current release · Phase 10

Use the full archive. Install Node 24, open the directory with package.json, run `npm ci`, then `npm run dev -- --port 3000`. Open http://localhost:3000/. For a production preview run `npm run build` then `npm run preview` and use the address printed by Vite.

Try 3000 BCE for early Egypt and separate community extents, 1250 CE for a Mongol reconstruction or 1500 CE for the Sultanate of Bengal. Open the map legend or read each record for actual source intervals. Try [Mughal maps](http://localhost:3000/#/compare?tab=empires&a=mughal), [Nan Madol](http://localhost:3000/#/profile/nan), [ice shelf breakup](http://localhost:3000/#/compare?tab=photos&pair=larsen-b) and [Carved, stacked, afloat](http://localhost:3000/#/discover?path=stonecities).

See [final assessment](FINAL_REPORT.md), [coverage tables](../data/COVERAGE10.md), [reproduction](PHASE10.md) and [rights](../../SOURCES.md). The complete collection is restricted to noncommercial use with additional conditions. Check individual licenses before sharing extracts.

For final verification install the browser engine with `npx playwright install chromium` or set CHROMIUM_PATH to an existing Chromium. Run `python scripts/notices10.py` then `bash scripts/check.sh`. Browser sweeps and source cache checks are described in PHASE10.md. Prior walkthroughs and counts below refer to earlier editions.

## Phase 9 walkthrough

In the complete project use Node 24 and run `npm ci`, then `npm run dev -- --port 3000`. Visit http://localhost:3000/. Select 60 BCE, 117 CE or 200 CE for reconstructed Roman extents. Try **Infrastructure** at 117 CE or **Trade** at 1200 CE. Choose Rome in empire comparison. Explore these routes after starting the app.

- [Great Zimbabwe](http://localhost:3000/#/profile/zim)
- [Stone construction journey](http://localhost:3000/#/discover?path=stonework)
- [Two Roman reconstructions](http://localhost:3000/#/compare?tab=maps&x=117&y=200&c=17,38,4)
- [Columbia Glacier](http://localhost:3000/#/compare?tab=photos&pair=columbia-glacier)
- [Maddison estimates](http://localhost:3000/#/study/MPD.PC/IND/1821)

Use `bash scripts/check.sh` for dependency, type, lint, data, production and Playwright checks. Set CHROMIUM_PATH if using system Chromium. For additional QA start `npm run preview -- --port 4190 --strictPort`, then run `node scripts/verify8.mjs 4190`, `node scripts/capture9.mjs` and optionally the same capture command with a trailing `webkit` or `firefox` argument. Use `python3 scripts/review.py` after running `node scripts/network9.mjs` for the six network views alongside the 28 main captures. For WebKit on an IPv4-only runtime serve dist on a literal loopback address and set ATLAS_URL to that URL for scripts/capture9.mjs. See [reproduction notes](PHASE9.md). New ODbL database notices are in public/maps and public/layers.

## Discover · Phase 8

Use the full project with Node 24. Run `npm ci`, then `npm run dev -- --port 3000` and open http://localhost:3000/#/discover. Choose **Surprise me** after selecting a region, follow **Reshaping the land**, or open [the Padma crossing](#/discover?item=padma) within the app. The browser Back button retraces individual stops.

See [Discovery](../data/DISCOVERY.md), [review](REVIEW_REPORT.md) and [previous review](PHASE7_REPORT.md). Run `bash scripts/check.sh` with Chromium installed for the full checks and production build. Set CHROMIUM_PATH to the system Chromium executable if needed. With `npm run preview -- --port 4189` running, use another terminal for `node scripts/verify8.mjs` and `node scripts/capture8.mjs`. Add the argument webkit to the capture command for WebKit smoke checks with its Playwright runtime installed. The earlier capture counts refer to the Phase 8 release.

## Compare · Phase 7

Open **Compare** in the navigation. The two maps start in Europe in 1914 and 1925. Enter years, try **Swipe**, or unlock the cameras. **Explore a change** jumps to ten starting points. Try Shanghai in **Then & now**, Istanbul in **Places**, and the Ottoman snapshots in **Empires**. Use **Share** to copy your selection. Press Escape to return to the atlas.

Use the full project for local exploration. The review ZIP has sample data only. See [comparison behavior and rights](../data/COMPARISON.md), [completion report](PHASE7_REPORT.md), [prior review](PHASE6_REPORT.md), and [performance](PERFORMANCE.md). The setup below still applies. Use Node 24 for the type-stripping audit. Run `node scripts/compare-audit.mjs` to audit comparisons or `bash scripts/check.sh` for all checks. For screenshots, serve the production build with `npm run preview -- --port 4188` and run `node scripts/capture7.mjs` separately.

## Phase 6 walkthrough

Open **Archive** from the header or visit `/#/archive`. Look for Mansa Musa. Open the map detail, expand its attribution, then follow the Mali Empire link. For two different interpretations of 1453 visit `/#/profile/ottoman` and follow **Turning points**. Arrow keys step through the current image selection. Escape closes the viewer. Browser Back restores the previous route.

The full archive works locally with the normal setup below. The small review package is for inspection and includes eight archive thumbnails and one comparison pair. See [visual sources and regeneration](../data/VISUAL_ARCHIVE.md), [Phase 6 report](PHASE6_REPORT.md), [prior review](PHASE5_REPORT.md) and [measurements](PERFORMANCE.md). Run `node scripts/audit-visuals.mjs` on the full copy. For visual QA run `npm run preview -- --port 4186` after building, then run `node scripts/capture6.mjs` in a second terminal. The script writes PNGs to screenshots/phase6. Use `bash scripts/check.sh` for the complete Chromium suite.

## Phase 5 walkthrough

Choose **Map layers** in the floating controls. Try **Population**, select density and jump to 1500 CE. The map uses modern reporting areas. Use the list icon to find a country, or select it directly. Open **Source & display** for coverage, credits and opacity. A cluster opens its members. Use **Events** and choose 1324 to find Cairo. Choose **Present** before exploring the road, rail or port inventories. **Political** restores the political atlas at the requested date. Use **World** to find an indicator and **Map this indicator** for a dated view.

Run the full project using the setup below. The lightweight review archive contains samples only. See [layer sources and import instructions](../data/LAYERS.md), [Phase 5 report](PHASE5_REPORT.md) and [release notices](../../public/layers/NOTICE.txt). The density derivative also carries noncommercial share-alike conditions.

## Phase 4 walkthrough

Open **World** (chart icon on a phone) after selecting 2019. Compare reporting regions, inspect the annual chart by keyboard and expand the table. Choose **Indicators**, search for GDP and select a geography. Try **200 BCE** on the World page to see a historical range. Study dates can be examined independently. **Map this year** explicitly changes the atlas. **Return to map** preserves your previous context. Search for Mansa Musa or open /#/profile/ghana/13 for the energy topic. Direct links include /#/study/world/WLD/2019 and /#/study/SP.POP.TOTL/IND/2019.

Read [statistical methods](../data/STATISTICS.md) and the CC BY 4.0 notice in public/series alongside the previous rights information. Keep all notices. Python is only needed for reimports or packaging. The checked-in data work offline with the local server.

## Launch

Install Node.js 24 LTS with npm. Open a terminal in the directory containing this README and package.json. Run these commands one line at a time.

```sh
npm ci
npm run dev -- --port 3000
```

Open http://localhost:3000 in your browser, or use the address printed by Vite if the port is busy. Leave the terminal running. Press Ctrl+C to stop. There are no API keys, accounts or database setup steps. If a locked-down environment blocks the default npm cache, set npm_config_cache to a writable temporary directory.

Drag, pinch, scroll or use zoom buttons. With the map focused use arrow keys, +, − and Home. Press / to search. Select a name or choose a continent or ocean in the index. On a phone, open the place button at the bottom to read details and save a place. Saves are local to this browser. Use Escape to dismiss dialogs or exit focus mode. The map badge explains the source and legend. Jump to year opens era navigation and BCE/CE input. The dated maps are for 1 January of 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Within this interval, missing years resolve to the closest sample (earlier on a tie). Partial European maps are exact-year only at 1816, 1835, 1850, 1863, 1875 and 1885. Settlement-only dates are 100, 500 and 1200 CE. No political match is offered for other years outside the January series. Dates are discrete and all coverage is partial. Press play to advance or use the arrows. In search try USSR, Ottoman Empire, a supported year or a continent. Select a year from a political result. Names can be retrospective. The series depicts generalized legal borders, not comprehensive control, cultural geography or complete disputed claims. See the source badge for details.

## Verify and preview

```sh
npm run typecheck
npm run lint
npm run coverage
npm run build
npx playwright install chromium
npm test
npm run preview -- --port 4176
```

Run the build before tests. Tests start and stop their own production preview on port 4173, so keep that port free. If Chromium is already installed, skip the browser install and run e.g. CHROMIUM_PATH=/usr/bin/chromium npm test on Linux. Open http://localhost:4176 for the manual production preview after tests. For new screenshots, run `node scripts/capture4.mjs` against this preview. It accepts the same CHROMIUM_PATH variable.

## Project map

- src/App.tsx coordinates navigation, dialogs, selection, local saved places and playback. src/Timeline.tsx and src/dates.ts control year entry, eras and date resolution.
- src/Map.tsx and src/camera.ts handle gestures and cylindrical projection. src/Political.tsx and src/paths.ts draw and pick polygons. src/HistoryPanel.tsx presents territory context. src/Index.tsx preserves geographic browsing.
- src/useAtlas.ts loads versioned snapshots with validation, request cancellation and a bounded cache. src/data/political.ts connects mapped observations to the original historical record and coverage model. scripts/import_history.py and scripts/catalog.mjs rebuild the checked-in data. See DATA_ARCHITECTURE.md for reproduction, limitations and attribution.
- npm run coverage validates all packs, search catalog and coverage references. Use `node scripts/coverage.mjs --full` for individual political coverage cells. See research/coverage.json for profile coverage. The four test suites use Playwright and axe. Run `node scripts/performance.mjs 4176` against the preview.
- src/library contains the profile reader, contracts, data loaders and search indexes. See [LIBRARY.md](../data/LIBRARY.md) for data rebuilds, [PERFORMANCE.md](PERFORMANCE.md) for measurement details and [PHASE3.md](PHASE3.md) for progress. Run `bash scripts/check.sh` to refresh local check logs in evidence/.
- Modern browsers need Canvas 2D, Pointer Events and DecompressionStream. Deploy from the site root. Preserve the .bin files as binary assets. Python and GIS packages are only needed to reimport upstream data. No hosted tile service, backend or login.

Read [project rules](../../AGENTS.md), [vision](../../PROJECT_VISION.md), [roadmap](../../ROADMAP.md), [design system](../../DESIGN_SYSTEM.md) and [sources and architecture](../../DATA_ARCHITECTURE.md) before extending the atlas.

For the additional profile, ranking and scatter screenshots also run `node scripts/details4.mjs` against port 4176. See [Phase 4 handoff](PHASE4.md) and [measurements](PERFORMANCE.md). Run `python scripts/check-observations.py /path/to/cache` against the original source cache to independently compare retained values.


## Phase 5 verification
From the complete folder run `bash scripts/check.sh` with Playwright Chromium available. Set CHROMIUM_PATH to the installed Chromium executable if necessary. For the extra measurements, serve the production build with `npm run preview -- --port 4185 --strictPort --bypass-lock`. In another terminal run `node scripts/performance5.mjs chromium`, `node scripts/performance5.mjs webkit` with WebKit installed, and `node scripts/capture5.mjs`. The latter writes 40 captures in screenshots/phase5. Run `python scripts/review.py` from the QA workspace to create three checked archives one directory above it. Previous release procedures are historical records.

## Focused polish verification

The Phase 10 ZIPs and dated reports describe the prior handoff. The working tree contains the later refinements in [POLISH.md](POLISH.md). Use Node 24 and run `npm ci`, then `npm run dev` locally. Verify with `npm run typecheck`, `npm run lint`, `npm run coverage`, `npm run build`, then `npm test`. The tests need Playwright Chromium or CHROMIUM_PATH pointing to an installed Chromium. To capture the focused screens, set ATLAS_CAPTURES to a local folder when running `npx playwright test tests/polish.spec.ts`. The browser tests use the production build. For the paired measurements, serve original and current production previews locally on ports 4291 and 4292 and pass the port order to `node scripts/polish-metrics.mjs` and `node scripts/search-polish.mjs`. Both runs used `4291 4292 4292 4291 4292 4291 4291 4292 4291 4292`.
