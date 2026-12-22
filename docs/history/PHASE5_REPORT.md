# Earth Through Time · Phase 5 review

12 December 2026 • Visual First, Text Second

**Eleven working layer families, selective coverage.** Select Map layers, then a subject. Use the metric control and date ruler, tap a feature or open the searchable index. Try Cairo in 1324, population density in 1500 or the US electricity sample in 2019. Use Political to return to the earlier atlas. No Phase 6 features were started.

## What changed

Kept the illustrated terrain, compass, editorial type and Canvas projection. Added a compact icon selector, variable opacity, a collapsible date-aware key, exact-year requests, sampled playback, city overlays, hover, direct selection, group inspection, keyboard list access, feature sheets and linked charts. Changes of layer preserve the camera and requested date. A missing year gives explicit jumps. The legend identifies the actual edition or year, including when using Present. The physical reference remains available.

World and indicator pages foreground recorded values and trend charts. Relevant rankings sit beside the trend on wide screens. Explanations remain under expandable methods. The dated indicator action opens that map. Profiles have compact place and event navigation. Earlier sources, 30 profiles, charts, city records and atlas search are retained. No synthetic illustrations or fabricated routes were introduced.

## Coverage

| Layer | Delivered evidence |
|---|---|
| Political | 1,972 historical CShapes records plus 61 regional records across 18 maps. Separate 242-unit modern reference |
| Population | 18 population, health and education measures plus density reconstruction |
| Economy | Ten metrics, including nominal, real and PPP series |
| Trade | Three national measures and 1,081 named modern ports |
| Cities | 355 dated observations for 79 cities plus national urban growth, share and totals |
| Infrastructure | 10,029 road parts, 2,840 rail parts, air passengers and container traffic |
| Technology | Internet use, mobile and fixed broadband subscriptions |
| Environment | Forest share and CO₂ per capita. Carbon coverage limited to 11 mapped areas |
| Energy and resources | Five national indicators plus 9,126 US plants with positive reported generation for 2019 |
| Agriculture | Five measures covering land, cereal yields, crop production and economic contribution |
| Events | Six approximate city locations in 330, 1204, 1324, 1453, 1521 and 1644 CE |

The 49 earlier indicators contain 448,203 observations. Of those, 424,715 can be matched to the modern reference map. An additional 51,144 population density averages span 263 sampled years from 10,000 BCE to 2023 CE. Together these supply **475,859 mappable observations across 212 reporting codes**. This counts values, not unique countries per year. National series span 1960–2024 with different start and end years and substantial gaps. The [metric audit](evidence/layer-validation.txt) lists counts and bounds for every ID. See the [indicator registry](../../research/indicators.json) for definitions and [layer inventory](../../research/layers.json) for coverage, exact source links, digests and editions.

European samples cover 1816, 1835, 1850, 1863, 1875 and 1885. The partial international series covers 1 January 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Political snapshots keep the earlier date policy. Earlier settlement and event evidence does not extend political coverage. The modern administrative edition is Natural Earth 5.1.1 from May 2022. Modern reporting geography never implies political control at the observation date. Counts of road and rail parts are not counts of distinct routes.

## Data and rights

- Natural Earth 10m transport extracts use public-domain ports and roads 5.0.0 and railroads 4.1.0. Modern references only, simplified for display.
- WRI and contributors, Global Power Plant Database 1.3.0, CC BY 4.0. The map uses the positive 2019 generation column, not installed capacity. There is no inference about places outside the reporting sample.
- OWID density, July 2024, draws on HYDE, Gapminder, UN and FAO. Retain CC BY 4.0 and CC BY 3.0 IGO credits and distribute this adaptation noncommercially under CC BY-NC-SA 3.0 IGO.
- Existing WDI and carbon extracts retain CC BY 4.0 attribution. Both CShapes series and their derivatives retain CC BY-NC-SA 4.0. Keep separate notices. The whole collection is not cleared for commercial use.
- See [license registry](../../SOURCES.md), [new attribution](../../public/layers/NOTICE.txt), [layer evidence and candidate decisions](../data/LAYERS.md) and [statistical methods](../data/STATISTICS.md). Events reuse the cited profile texts with city-scale Natural Earth anchors.

## Engineering and verification

Separate data import, validation, on-demand storage, spatial drawing and presentation. The renderer retains shared polygon paths and camera math. Geographic buckets, viewport rejection, screen-space clusters, memoized modern keys, bounded caches and cancellation limit work. Corrupt data offers retry. Fixed per-metric thresholds use pooled observations. A hatch marks missing values and dashes indicate flagged political boundaries. Coverage differs by provider and period.

[Measured performance](PERFORMANCE.md) compares an independent Phase 4 rebuild with Phase 5 in Chromium. Resource bodies increased by 4,648 bytes for both sizes. No statistical, political or layer packs loaded initially. Desktop and phone first contentful paint was 280 and 180 ms. Cold modern map took 688 and 289 ms, slower than the baseline of 592 and 186 ms. First search also took longer. Population opened in 502 and 860 ms. Its 4× playback step took 1,101 and 942 ms including the 800 ms delay. Final measured JS heap was 39.1 and 32.3 MB after the longer interaction path. These are single local browser samples, not field guarantees.

## Actual checks

- Dependency inventory, TypeScript, Oxlint, production build and combined data audits completed successfully. The importer reproduced six output packs from cached pinned inputs. Geographic validation checked the release hashes and individual points, line parts, coordinates, years, source links, event references, crosswalk, classes and value counts.
- Chromium passed all 50 Playwright tests in 2.8 minutes, including the earlier 43 regressions. The first pass caught an urban selector transition and a narrow-screen overflow. Both were fixed. After the US scope label and camera shortcut were added, the seven layer cases were rerun and passed in 51.2 seconds. These seven are part of the 50, not additional tests. Coverage includes all 11 families, all 50 numeric choices, transport and plant packs, real Canvas selection, group inspection, dates, cancellation, retries, playback, accessible keyboard alternatives, automated axe scans, reduced motion and touch emulation.
- WebKit 27.2 completed the separate desktop and phone smoke path including political and statistical playback, roads, plant points, search and Cairo inspection. A busy earlier run missed the Pause button after playback finished. The measurement now pauses only when playback is still active and checks the actual transition. Firefox 162 crashed at page creation. No successful Firefox, physical-device or manual screen-reader result is claimed.
- Captured 40 Chromium images at 1440 × 900, 1280 × 720, 820 × 1024, 390 × 844 and 360 × 800. Reviewed representative captures. Fixed offscreen panel scrolling and narrow-grid overflow. A final CSS pass separates the tablet fit control from the legend and conceals covered buttons behind the mobile layer chooser. Timing samples precede this cosmetic adjustment.
- Source validation logs, captures inventory, performance outputs, failed Firefox attempt and successful test summaries live in [evidence](evidence/). See [Phase 5 handoff](PHASE5.md) and [prior report](PHASE4_REPORT.md).

## Limits and review files

There is no accepted ancient or medieval political layer or verified commercial replacement for CShapes. No routes were inferred from trade statistics. Missing sublayers include historic trade and infrastructure networks, fine spatial density, irrigation, localized climate fields, resource deposits, individual invention sites, city-level population and comprehensive event locations. See the GIS review for specific exclusions. No directly matched historical images were available for the six event locations. Existing licensed imagery remains in profiles. The map combines one primary theme with optional settlements and reference controls. It does not superpose arbitrary quantities.

Next priorities within the approved scope are broader dated source coverage, accounting-area audits, cold map and mobile profiling and Firefox verification. Phase 6 awaits explicit approval.

The review ZIP is for inspection. It includes source, configuration, lockfile, tests, schemas, notices, coverage, manifests, import tools, representative samples and this report. See [exclusion inventory](../data/EXCLUSIONS.md) for sizes and purposes. The separate full ZIP retains all runtime assets. The screenshot ZIP contains the captures and credits. Use Node 24, install with npm ci, then launch with npm run dev. See [README](../../README.md) for details.
