# Earth Through Time • Phase 4 technical and design review

12 December 2026 UTC · Comprehensive historical information

**Scope.** The existing atlas now connects a World overview, an indicator explorer, profile topics and search. All fifteen categories have evidence somewhere in this collection. Coverage is selective. The original 30 profiles and 18 political snapshots remain intact. Phase 5 has not started.

## Reviewing the application

Use earth-through-time-phase-4.zip for a working project. Extract it and run `npm ci` followed by `npm run dev` from the folder containing package.json. Node 24 LTS and a modern browser with Canvas and DecompressionStream are required. No hosted database, runtime credentials, paid service or external statistical API required.

1. Select 2019. Open **World** using the chart icon on small screens. Inspect the population trend, urban share, region scatter and recorded values. Switch geographic group. Follow a dated indicator link to the methods and the economies reporting that year.
2. Choose **Indicators** and look up GDP per capita. Compare the definitions of current US dollars, constant 2015 US dollars and constant 2021 international dollars. Open the numerical table and inspect years with the keyboard. The chart does not connect missing years.
3. Try 200 BCE in the study form. The Census compilation gives 150–231 million for the world. Try 1914 to see an unsupported population year alongside other dated evidence. The study can move independently. Map this year changes the atlas, while Return to map restores its previous state. Political geography can resolve to a nearby map. Statistics use the requested year.
4. Search for Mansa Musa, Mimar Sinan or Yam relay. Read the Mali profile’s everyday-life topic and the Ghana profile’s energy topic. Explore a linked entity and use browser Back. A profile without a verified outline remains readable.

## Delivery inventory

- **49 indicators and 448,203 observations** including 447,270 World Bank WDI and 933 OWID-processed emissions estimates. This includes 17,946 provider aggregate observations. The scope covers 217 economies and territories in total plus World and seven region codes. Indicator coverage varies. The 217 are reporting geographies, not a count of independent political states.
- **39 additional historical population summaries** at selected dates from 10,000 BCE through 1950 CE. These are separate ranges or single estimates. The world CO₂ per person reconstruction runs from 1750 through 2023. Selected national CO₂ observations start no earlier than 1960. The World Bank extract covers 1960–2024. Latest and actual observation dates remain visible. Present uses the 2024 overview, never an assertion of live coverage.
- **All 30 profiles enriched** with 33 question-led readings, links into the 15 subjects and a profile-period label. Eleven modern subjects have explicit statistical associations. Nineteen historical scopes remain separate. Of 30 profiles, 17 have a linked political map and 13 have no verified linked outline. Existing 79 settlement identities, 11 relationships and five museum images retained.
- **12 named people and 64 indexed events** connect the existing 69 event accounts. Five pairs now point to common event identities. The 1848 treaty, for example, preserves both the US and Mexican perspectives. The person index supports discovery and source links, without claiming full biographies.
- Profile navigation distinguishes linked readings, partial combinations, statistics and gaps. Indexed searches include named people, dates, topics, events, the full indicator list and the specific technologies and infrastructure covered by readings. Profile and study routes preserve the mounted map. The reader is linked to the map through the existing edition-specific entity associations.
- Reused React, TypeScript, Vite, SVG and the existing physical background and political Canvas. The statistical workspace and subject search load on demand. The per-metric data cache holds four packs. Presentation includes line and area modes, partial horizontal rankings, composition, regional scatter, dated events, hover inspection, keyboard controls, sources, tables and retry paths.

## Category audit

An article can inform multiple topics. The counts are association counts. Each metric belongs to one primary category. Counts reflect retained series, excluding the separate 39-row historical population table. The overview and existing profile narratives add context beyond the notes column.

| Subject | Reading links | Indicators | Observations | Example evidence |
|---|---:|---:|---:|---|
| Government | 14 | 0 | 0 | Citizenship, imperial rule, dual monarchy, constitutions |
| Population | 2 | 8 | 116,908 | Qing population estimates and changing extent, migration, age shares |
| Economy | 5 | 10 | 83,751 | Inca labor obligations, prices, unemployment, income distribution and output |
| Trade | 4 | 3 | 28,028 | Mali commodity exchange and trade shares |
| Cities | 6 | 1 | 14,369 | Constantinople, Angkor and urban population growth |
| Infrastructure | 7 | 2 | 10,681 | Relay roads, rail gauges, port and aviation traffic |
| Science and technology | 6 | 3 | 21,899 | Aryabhata, quipu, internet adoption and subscriptions |
| Wars and diplomacy | 8 | 0 | 0 | Kalinga, partition, treaties and diplomatic recognition |
| Culture | 5 | 0 | 0 | Mughal painting, writing, faith and patronage |
| Everyday life | 8 | 0 | 0 | Rural Mali, Andean labor, Soviet housing and displacement |
| Health and education | 2 | 10 | 75,444 | Ghanaian health context, mortality, schooling and literacy |
| Environment | 2 | 2 | 8,471 | Khmer waterworks, forest area, fossil and industrial CO₂ |
| Energy | 0 | 5 | 31,104 | Access, generation and final consumption, Ghana example and interpretive guide |
| Agriculture | 3 | 5 | 57,548 | Andean storage, land, cereal yields and crop index |
| People and events | 9 | 0 | 0 | Connected event accounts and indexed people |

[Profile and category inventory](../../research/study-coverage.json) · [Metric registry](../../research/indicators.json) · [Historical readings](../../src/studies/notes.json) · [People](../../src/studies/people.json) · [Events](../../src/studies/events.json) · [Crosswalk](../../src/studies/crosswalk.json)

## Attribution, methods and safeguards

Read [STATISTICS.md](../data/STATISTICS.md), [SOURCES.md](../../SOURCES.md), [editorial references](../../research/references.json) and all four public NOTICE files before redistribution. The indicator registry preserves source URLs, providers, versions, definitions, file hashes, geographic scope and dates.

- [World Bank WDI](https://data.worldbank.org/indicator/SP.POP.TOTL), 11 November 2026 update, 48 individually checked CC BY 4.0 series. Publisher aggregates only. Definitions and exact institutions travel with each series. Missing rows remain missing. Some annual observations are modeled. Provider files do not label every point’s method individually.
- [Global Carbon Budget via Our World in Data](https://ourworldindata.org/grapher/co-emissions-per-capita), 10 November 2026, [origins and licenses](https://api.ourworldindata.org/v1/indicators/1356786.metadata.json), CC BY 4.0. Excludes 2024 onward to avoid projected population denominators. Credit and identify adaptations as specified in [series notice](../../public/series/NOTICE.txt).
- [US Census Bureau historical compilation](https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html). Numerical summary facts only. Differences among estimates cannot be read as probabilistic confidence intervals.
- [CShapes](https://icr.ethz.ch/data/cshapes/) retains CC BY-NC-SA 4.0 restrictions. Do not commercialize the atlas with this data without permission or replacement. Natural Earth remains a public-domain modern reference. Pleiades points retain contributor attribution under CC BY 3.0. The five Met images remain CC0.

## Phase 3 issues and open research

The map still offers regional Europe in 1816, 1835, 1850, 1863, 1875 and 1885, and partial global political observations on January 1 of 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Present includes Natural Earth 5.1.1 (May 2022). Settlement-only views in 100, 500 and 1200 CE are unchanged.

No earlier political geometry passed review. Historical-basemaps has mixed source lineage, Harvard dioceses describe church administration, OpenHistoricalMap has individual provenance and rights exceptions, and geoBoundaries does not establish the historical sequence. Earlier statistical reach does not imply map coverage. The research log also covers the Maddison Project and HYDE. More work is needed on historical economic territory definitions, disputed and colonial identities and geographic sources before 1816.

Depth improved for Mali and Ghana, Khmer water infrastructure, Mongol transport and Inca labor, storage and record keeping. These selections do not resolve geographic imbalance. No new dedicated profiles, full biographies, georeferenced trade polylines or new archival imagery were added. Detailed government sequences, multilingual names and primary evidence of ordinary lives remain uneven. The prose review was internal. Claims are traceable to reference material without independent specialist certification.

## Verification and performance

[Measurement methods and baseline](PERFORMANCE.md) · [Chromium](evidence/phase4-chromium.txt) · [WebKit](evidence/phase4-webkit.txt) · [Firefox attempt](evidence/phase4-firefox.txt)

| Local Chromium | Phase 3 desktop | Phase 4 desktop | Phase 3 phone | Phase 4 phone |
|---|---:|---:|---:|---:|
| Initial resource bytes | 860,594 | 861,924 | 749,420 | 751,196 |
| First contentful paint, ms | 132 | 200 | 316 | 208 |
| Modern layer, ms | 567 | 722 | 196 | 472 |
| 1914 map, ms | 334 | 355 | 134 | 160 |
| Search, ms | 100 | 108 | 91 | 139 |
| Profile, ms | 253 | 253 | 151 | 124 |

World opened in 805/513 ms, followed by the indicator trend in 251/168 ms in desktop/phone-sized Chromium. The five-viewport review uses emulation. The measured mobile paint and profile actions improved in this sample while geographic activation and search took longer. Avoided unchanged canvas redraws and deferred detailed statistics, but an overall performance improvement is unproven. Profile the modern pack before greater density. WebKit 27.2 completed both sizes for map and statistical flows. Firefox 162 crashed creating a page. No manual screen-reader certification, physical device, WAN or full cross-engine benchmark.

[Independent CSV comparison](evidence/phase4-values.txt) matched all 448,203 original values. The WDI comparison distinguished 6,000 reported zeroes from 205,200 missing cells within the retained economy and aggregate rows. [Isolated regeneration](evidence/phase4-import.txt) matched all 49 files, four indexes and registry. See [TypeScript](evidence/typecheck.txt), [lint](evidence/lint.txt), [validation](evidence/coverage.txt), [production build](evidence/build.txt) and [browser tests](evidence/tests.txt).

Final dependency, TypeScript, Oxlint, data validation and production build checks succeeded. **43 of 43 Chromium tests passed** in 2.4 minutes. Tests cover the retained atlas, signed dates, profiles, all topic options, dated associations, overview and charts, filtering, shared events, missing years, requests and retries, keyboard use, touch, mobile and tablet layouts and selected axe WCAG checks. An initial accessibility failure led to a focusable data table. Inspection of the profile details then revealed misplaced captions. The final suite includes a layout and link regression check for that correction. Earlier performance samples preceded this caption correction.

## Review files and next steps

The small earth-through-time-phase-4-review.zip includes source, tests, build files, documentation, credit notices, scripts, research, schemas, indexes, raw QA results and three small statistical and three geographic samples. It omits the binary runtime files and cannot run standalone. [Exclusions](../data/EXCLUSIONS.md) records sizes and purposes. The full source and runtime archive is earth-through-time-phase-4.zip. Screenshots are distributed separately as earth-through-time-phase-4-screenshots.zip. The 34 captures cover 1440×900, 1280×720, 820×1024, 390×844 and 360×800. See [layout captures](evidence/phase4-captures.txt) and [detail views](evidence/phase4-details.txt).

Start with [README](../../README.md), [scope and recovery](PHASE4.md), [data architecture](../../DATA_ARCHITECTURE.md), [design system](../../DESIGN_SYSTEM.md), [roadmap](../../ROADMAP.md) and [original Phase 3 report](PHASE3_REPORT.md). Prioritize independent historical review, source-level uncertainty, finer early coverage, repeat latency measurements and real device testing. Await explicit approval before beginning Phase 5.
