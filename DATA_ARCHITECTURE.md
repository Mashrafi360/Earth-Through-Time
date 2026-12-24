# Evidence, space and time

## Current code

The rebuild of December 2026 changed the interface and kept every record. These are the parts that touch data now. Sections further down that mention `src/Map.tsx`, `src/Political.tsx`, `src/paths.ts` or `src/visual/Room.tsx` describe the earlier interface.

| Part | Reads | Notes |
|---|---|---|
| `src/planet/geometry.worker.ts` | `public/history`, `public/maps` | Triangulates one survey at a time off the main thread. Nothing is drawn between two dates. |
| `src/planet/tints.json` | built by `scripts/tints.mjs` | A paint slot for each polity, so neighbours differ. No meaning beyond that. |
| `src/library/*` | `public/library` | Societies, events, cities and search. |
| `src/studies/model.ts` | `public/series` | Published strings are kept. A missing value is a gap and never zero. |
| `src/about/cover.json` | built by `scripts/cover.mjs` | Share of land outlined on each survey, without Antarctica. |
| `src/compare/crowd.json` | built by `scripts/crowd.mjs` | World population at published dates only, with the lowest and highest estimates. |
| `public/library/shapes.json`, `sizes.json` | built by `scripts/shapes.mjs` | Outlines on an equal-area projection. |
| `src/gallery/tones.json` | built by `scripts/tones.mjs` | Dominant colour of each picture, for the colour arrangement. |
| `src/story/sites.json` | by hand | One representative site for 7 societies that have no mapped extent. A point, never a border. |
| `src/time/headlines.json` | by hand | A short headline for each of 180 recorded events. Wording only. |
| `public/library/<id>.json` → `events[].text` | by hand | The short text under that headline. Its sources are in `events[].refs`, listed in `research/references.json`. After a change run `scripts/studies.mjs --write` and `scripts/event-layer.mjs`. |
| `src/time/moments.json`, `moment-text.json`, `tours.json` | built by `scripts/moments.mjs` from `research/moments.txt` and `tours.txt` | 108 turning points and 17 tours. The longer text loads when an event is opened. See [FOCUS.md](docs/data/FOCUS.md). |
| `public/read/<id>.json`, `at-<id>.json` | built by `scripts/reading.mjs` from `research/reading/people.txt` and `events.txt` | The longer texts of the pages to read. Each loads with its page. A year before 1000 must carry its era in the text. |
| `public/ground` | built by `scripts/grounds.mjs` | One still relief map for each civilization and event, and the outlines of a civilization on its mapped dates. |
| `src/time/periods.ts` | by hand | Seven periods used for finding your way. Not evidence. |
| `src/play/daily.ts` | events, objects and outlines that are already loaded | Deals the five questions of a day from the records by fixed rules. Nothing about a question is stored. |
| Browser storage | `ett-seen`, `ett-best`, `ett-daily` | What was opened, best results, and the answers of the day. Never sent anywhere. |
| `research/focus.json` | by hand | What was cut in December 2026 and why. `scripts/focus.mjs` keeps it out. |
| `public/planet` | built by `scripts/terrain.py`, `terrain.mjs` | Modern relief and sea floor. Heights are exaggerated. `relief-t` and `water-t` are small copies that come first, built by `scripts/first.mjs`. |
| `public/library/texts.json` | built by `scripts/texts.mjs` | What the search reads besides names. It loads when the search opens. After a change of any text run the script. |
| `public/library/<id>.json` → `overview` | by hand | The first lines of a civilization. For 29 of them `research/profiles.txt` holds the same text. |

The globe is seen through a long lens from a distance. The flat map uses Equal Earth, so areas compare fairly. Older notes about a cylindrical map apply to the previous interface. `src/dates.ts` still decides which survey answers a year.

## Phase 10 · current scope

The live inventory supersedes earlier phase counts. See [Phase 10 rebuilding and source assessment](docs/history/PHASE10.md), research/clio.json, research/clio-links.json and research/audit10.json. The shared canvas accepts 29 additional compressed, versioned Cliopatria selections. The catalogue holds local map handles. Keep these separate from original source labels and stable profile IDs. A grouping can cross cities and profiles. An outside interval, name resemblance or shared position is insufficient to join identities. Rebuild indexes alongside the catalogue.

Use signed civil dates and ordinal distances across the BCE transition. Before 1886 the resolver accepts only exact atlas dates. The January series uses nearest observations inside 1886–2019 with earlier ties. Present has its own physical and political layers. Independent settlement years and thematic observations can exist without a political selection. Neither browsing nor playback interpolates geography. The archive and statistical measurement dates are separate again.

## Earlier implementation record

## Phase 4 information layer

See [STATISTICS.md](docs/data/STATISTICS.md) for import, registries, selection, geography, licenses, caveats and validation. src/studies/model.ts connects signed study dates, compact series metadata, geo codes, profile links and on-demand compressed files. evidence.ts defines extensible evidence classes. Qualitative records in notes.json link the existing profile, original sources and category numbers. people.json and events.json connect source-backed names and perspectives. research/study-coverage.json supplements the Phase 3 baseline. scripts/studies.mjs verifies the join. src/studies/Study.tsx supplies overview and discovery. Topics.tsx and Chart.tsx share the profile and search evidence. The study module includes only aggregate trends. Detailed series are fetched per indicator with a four-entry cache. Camera state stays on the mounted map.

## Phase 3 scope

The Phase 3 additions below supersede earlier statements about dates, visuals, the Present view and data availability. Preserve earlier import decisions for reproducibility. Read [model, review and rebuild](docs/data/LIBRARY.md) and [licensing and dataset research](SOURCES.md) before adding data.

## Physical background manifest

The physical inputs are modern global reference data. The [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) place raster and vector data in the public domain and allow modification and redistribution. Credit Natural Earth, principal authors Tom Patterson and Nathaniel Vaughn Kelso. Dataset versions are release identifiers, never observation dates.

| Product and source | Checked contents and role | Limits |
|---|---|---|
| [Cross Blended Hypso with Shaded Relief and Water](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/) [archive](https://naturalearth.s3.amazonaws.com/10m_raster/HYP_LR_SR_W.zip) | v2.0.0, 1:10m family, 16200 × 8100 WGS84, 1/45° pixels. Shaded relief with elevation and environmental tints. Supplies terrain, not numerical heights. | Multiple source dates, generalized water, baked shading. Colors are illustrative. No defensible single observation year. |
| [Land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/) [archive](https://naturalearth.s3.amazonaws.com/50m_physical/ne_50m_land.zip) | v4.1.0 WGS84 polygon shapefile. Generalized 1:50m land outlines provide shoreline strokes and land mask. | Scale differences can cause minor coastal offsets. Small islands can be omitted. No sovereignty information. |

Checked provider descriptions, archive versions, projection files, raster extent and resulting map. Reviewed Natural Earth I as a candidate only. Neither the geographic data nor the region index establishes historical boundaries, sea levels, population, climate measurements or historical time coverage. The source dialog carries the credits. The branded icon and compass are original SVG. The decorative valley WebP is generated artwork made for the project and disclosed in its text alternative and guide. No archival photos are used. Font and icon licenses ship in public/.

### Reproduction

The app consumes checked-in WebPs. Only offline regeneration needs Sharp 0.35.6. Download and unpack both archives in a temporary directory. Verify SHA-256 before extracting.

- HYP_LR_SR_W.zip — bff3d9363a82979c0a72798723bd3c69064e1467bf5725e2a4416194891676de
- ne_50m_land.zip — 0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162

From the repository root, install sharp@0.35.6 with npm install --prefix pointing to the temporary directory, copy scripts/cartography.mjs there and run node /path/to/temp/cartography.mjs /path/to/temp. Keep the working directory at the project root. This script expects those precise trusted inputs. It reads polygon rings, projects them into the raster grid, styles coastal edges, warms relief, adds seeded paper texture and exports a 5400px map, 2160px standard relief, 1080px overview and grain. No AI-generated geography.

src/camera.ts uses linear longitude and latitude with a 1.70 width-to-height ratio, equivalent to an equidistant cylindrical projection scaled horizontally by 0.85 relative to plate carrée. Longitude wraps and latitude clamps. Polar distortion is considerable. The map is for orientation, unsuitable for area or distance comparisons. The 30° graticule and labels use the same transformation. src/places.ts contains editorial reading cues and manually placed navigation anchors for seven continental regions including Oceania and five oceans. They are approximate typography and camera positions, never surveyed coordinates or outlines. Narrow displays show part of the world at a time. Use the index for labels outside the viewport.

## Historical contract

src/data/history.ts defines RecordEntry, Source, Period, Coverage, Collection and an async Adapter interface. It defines an empty collection for adapters. The political adapter supplies historical evidence. Use stable IDs and directed, typed, optionally time-bound relationships. Keep regions independent of states, empires, civilizations, settlements and cities. People, events, technologies, cultural records, trade routes and infrastructure can share a place and period without sharing sovereignty. Add subject-specific metadata through the content union. Multiple names may overlap by language and validity. Record mergers, divisions, successions and dissolutions as dated relationships. Do not overwrite older identities.

Use signed integer civil years (−1 = 1 BCE, 1 = 1 CE, no zero), inclusive start and end, stated precision and a note for uncertainty. Extend to finer granularity before using day-level events. Separate temporal uncertainty, geographic precision, evidence confidence and completeness. Boundaries and snapshots reference versioned geometry by URI. Prefer validated GeoJSON or TopoJSON in WGS84, reviewed for winding, antimeridian, holes, shared edges, projection and simplification. Preserve overlapping claims and disputes with alternate geometries, source-specific descriptions and non-color distinctions. Keep geographic regions visible only within their supported context. Never interpolate missing borders.

Future lookup must resolve scope, valid date, source and confidence together. Select only an appropriate verified snapshot, always show actual date and distance from requested date, and explain gaps. If no defensible match exists show unavailability. Do not carry modern boundaries into earlier views. Keep geometry and media lazy, simplify per zoom, cache by dataset and version and handle failed loads. Keep adapters separate from renderer and search.

Every relevant record needs context, scope, dates, confidence, citations with locators, methodology, limitations, version and licensing. Indicators require unit, series and method. Check currency year, nominal versus real, PPP basis, geography and denominators before comparing. Media needs type, origin, location, date, authenticity, credit, rights and alt text. Mark generated or reconstructed imagery explicitly.

## Ingestion and coverage

Evaluate Natural Earth, historical GIS collections, census records, UN, World Bank, Our World in Data, Maddison Project, Wikimedia Commons, OpenStreetMap, archives, museums, universities and archaeological collections per dataset. No blanket approval. Confirm availability, license and attribution, historical and geographic coverage, methods, accuracy, bias, missingness, version and intended use. Store the review and source link with each import. Block unsuitable or inaccessible datasets and document the gap and adapter. Never synthesize substitutes.

Run npm run coverage. The initial audit lists missing category evidence, supported entities, snapshot periods and declared entity × period × category cells. Zero issues with an empty collection means zero records to validate. Phase 1 had no historical coverage. See the current manifest below. The first two phases shipped without historical illustrations. The modern map is independent.

Status meanings are verified (reviewed evidence for the specified scope), partial (known omissions), estimated (method required), disputed (document competing claims), not applicable (justify), unavailable (research found no suitable evidence), unresearched (no review yet), planned (integration pending). Unlisted cells default to unresearched. Never infer completeness from a count. Flag missing references and licensing, invalid dates, unresolved links, inconsistent scope, units, unsupported verification and missing required media. The first audit checks basic structural errors. Before publishing data, add source-specific validators, runtime schema checks, full coverage matrices, asset existence tests, region and period gap reports, expert verification and editorial review. Automated checks cannot establish historical truth.

## Phase 2 • historical dataset review

Reviewed the source sites, project metadata, distribution files and licensing in the implementation session. The analysis distinguishes retrievable data, internal consistency and external historical certainty. No independent adjudication of every border is claimed.

| Candidate and retrieval | Coverage, method and uncertainty | Rights and decision |
|---|---|---|
| [CShapes 2.0, ETH Zurich](https://icr.ethz.ch/data/cshapes/) · [documentation](https://icr.ethz.ch/data/cshapes/CShapes-2.0_Codebook.pdf) · [archive](https://icr.ethz.ch/data/cshapes/cshapes_2.0.tar.gz) | Global series 1886–2019. Country-period polygons in WGS84. Based on Territorial Change Dataset, Biger's international and Brownlie's African boundary references. Chose Gleditsch–Ward membership including dependencies. Legal changes, incomplete recognition and uncertain frontiers. | **Selected**. CC BY-NC-SA 4.0. Name authors, link original and license, disclose adaptation, noncommercial only, share alike. See notice below. |
| [CShapes-Europe](https://icr.ethz.ch/data/cshapes/CShapes-Europe.geojson), same provider | 322 regional features inspected, 1816–2023. Annual From/To, status, holder and identifiers. Includes European parts of larger polities. No equivalent b_def field. The 1816 records include retrospective names Germany and Austria-Hungary. No comprehensive alternative-claim geometry established. | Site posts CShapes CC BY-NC-SA 4.0 and requests Cederman, Girardin, Müller-Crepon & Pengl (2025), *Nationalism and the Transformation of the State*. Excluded pending regional documentation, name reconciliation and confirmation of separate edition terms. |
| [André Ourednik and contributors, historical-basemaps](https://github.com/aourednik/historical-basemaps) · [index](https://raw.githubusercontent.com/aourednik/historical-basemaps/master/index.json) | 54 world layers indexed from −123000 to 2010 including 3000 BCE and 1500 CE. Heterogeneous adapted maps, some origins anonymous. The project describes fuzzy and overlapping ancient geography. Early layers include archaeological cultures and peoples. No uniform evidence of political control. | Repository carries [GPL v3 text](https://github.com/aourednik/historical-basemaps/blob/master/LICENSE). Preserve attribution, notices, license and corresponding source if applicable. Upstream rights and feature provenance not established. Excluded. |

No earlier data was substituted from modern states. The integrated series is globally scoped with partial coverage on every date. It omits some smaller polities, units below study thresholds and areas without records. No inference about habitation, political organization or absence of claims is justified by a gap. The codebook refers to 2017 but the actual version 2.0 distribution, site and extraction routine extend through December 2019. Standalone GeoJSON, CSV and shapefile were checked. Their reduced fields omit status, owner and b_def. The pinned GW TopoJSON provides all three. No R code is distributed.

**Source and redistribution** — Schvitz, Guy, Seraina Rüegger, Luc Girardin, Lars-Erik Cederman, Nils Weidmann, and Kristian Skrede Gleditsch (2022), [Mapping The International System, 1886–2017: The CShapes 2.0 Dataset](https://icr.ethz.ch/publications/cshapes-2/), Journal of Conflict Resolution 66(1), 144–61. Apply [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) to the adapted CShapes data including the catalog. Keep public/history/NOTICE.txt and visible attribution with reproductions. Commercial deployment needs separate permission or replacement data. The R package's software license is not used as a substitute for the provider's data terms.

### Interpretation and chronology

Each snapshot samples **1 January** of the stated year, inclusive start/end as in the provider's R extraction. These are observations at chosen dates. Source changes sometimes use default days or months. The 1914 map precedes the July outbreak of war. 1945 is January, not the postwar settlement. Legal changes under 10,000 km², wartime changes quickly reversed, unrecognized secessions and unrecognized reversed exchanges may be excluded. The mapping follows the source's view, without implying endorsement. Occupied is a dataset status. Do not use the series as a front-line map. Source uncertainty flag b_def=0 is territory-wide. Dashing marks the affected polygon, not individual doubtful segments. Absence of a flag cannot establish an undisputed border. Overlapping hits produce a choice notice. No comprehensive alternate claims or culture layer is supplied.

| CE | Units | CE | Units |
|---|---:|---|---:|
|1886|128|1960|164|
|1900|149|1975|162|
|1914|150|1990|159|
|1925|169|2000|177|
|1939|172|2010|180|
|1945|169|2019|181|

Counts are 1,960 dated observations, not unique countries. In src/dates.ts integer −1 represents 1 BCE, +1 represents 1 CE. Ordinals remove year zero for era arithmetic. Input spans 10000 BCE to current UTC year. No whole-map validity interval is assumed. Prefer exact sample year, otherwise the nearest within 1886–2019, ties earlier. Outside the interval, decline a political match. Requested year, shown map and unsupported status are distinct. Present opens modern physical relief only. The rail is ordinal and the era browser supplies an adjustable range. Playback advances through successful maps without interpolation at 0.5, 1, 2 or 4 times a 3.2-second interval.

Unit key is snapshot + GW code, with fid identifying the original source period. A reused GW code need not mean state continuity. Clear selection on date changes. Preserve original country_name and status. Display-name choices in src/data/names.ts apply only to sampled dates. They disambiguate composite source names such as Russia (Soviet Union) and Turkey (Ottoman Empire). Selected name references include the [Office of the Historian country guides](https://history.state.gov/countries/) for [Turkey](https://history.state.gov/countries/turkey), [Russia](https://history.state.gov/countries/russia), [Germany](https://history.state.gov/countries/germany), [Ghana](https://history.state.gov/countries/ghana), [the Congo](https://history.state.gov/countries/congo-democratic-republic) and others linked in the app. Name guides are context, not geometry sources. The index retains retrospective source labels for units without curated names. In particular, some dependency polygons are divisions of larger colonial administrations. These are not verified contemporaneous official titles. A full nomenclature and relationship audit remains pending. No synthetic historical biographies or profiles.

### Reproduction and checks

Normal use requires no GIS packages. To reimport from the repository root with Python 3.12, Node 24 and network access, run the following. Keep assertions enabled. Inspect new checksums and outputs before accepting any upgrade.

```sh
python -m venv /tmp/ett-geo
/tmp/ett-geo/bin/pip install shapely==2.2.0 numpy==2.5.5
curl -fL https://icr.ethz.ch/data/cshapes/cshapes_2.0.tar.gz -o /tmp/ett-gw.tar.gz
/tmp/ett-geo/bin/python scripts/import_history.py /tmp/ett-gw.tar.gz
node scripts/catalog.mjs
npm run coverage
npm run coverage -- --full
```

The importer pins SHA-256 6708b263224888c368aab136cdcae8a24c220bd07929af10f8bd69cf53634caa and reads the named XZ member without unpacking the archive to disk. It decodes absolute shared arcs with reversed indices, verifies ring junctions, preserves holes and multipart units, checks coordinate ranges and rejects unsplit dateline edges. This edition already splits them. Shapely checks validity before and after conversion. Invalid records would be repaired and flagged for review. No selected record required repair. Reject empty, nonpositive and out-of-range geometry. Simplify per unit with topology preservation, starting at 0.025° and reducing tolerance to meet an area-difference bound of the greater of 0.00001 square degrees or 2%. Round to 0.0001°. This check measures planar change only. Adjacent independent simplifications can yield thin seams or overlaps. Label point is the approximate pole of inaccessibility in the largest piece. These values are for drawing and navigation, never geographic statistics.

Pack JSON arrays are unit → polygons → rings → positions. Gzip bytes in .bin files avoid automatic Content-Encoding handling. Content-addressed manifest, checksum, count and runtime shape checks guard loading. SHA-256 uses Web Crypto when available and is mandatory in the offline audit. scripts/catalog.mjs builds the searchable name/status/year index without coordinates. npm run coverage checks catalog drift and pack hashes, validates records, source, licensing, dates, identifiers, owner links (0 means unresolved), flags, polygons and coverage. src/data/political.ts maps each observation into the original Collection, with citations and snapshot relationships in category 01. Remaining categories have no historical evidence loaded. Audit success establishes structural consistency only.

### Renderer and performance

Retained the Phase 1 cylindrical camera and added an independent canvas for polygons and labels. Raster and geometry share a linear 360° × 180° transform, the same wrap, viewport origin, aspect ratio and inverse hit testing. Path2D uses even-odd filling and selection for holes, bounding-box culling, cached paths and a device-pixel ratio cap of 2. Labels are prioritized and culled for space. The index remains available even for tiny or unlabelled units. A full MapLibre migration would require a tiled background, projection and polar work. The current approach avoids reprojecting the approved art, needs no new browser library and can add point/line layers or a second viewport. It has only been tested at up to 181 units per map. Profile larger layers before choosing worker preprocessing, a spatial index or WebGL tiles.

Abort stale requests, keep up to three decoded packs in insertion order and use versioned filenames. No geometry loads at startup. Require modern browsers supporting gzip DecompressionStream. Keep URLs same-origin, serve .bin as bytes, and provide modern geographic fallback only with explicit status. The 1080px overview precedes 2160px standard relief and the 5400px asset loads beyond 2300 CSS pixels of map width.

## Phase 3 extension

Use immutable editorial identifiers and observation-specific associations. The normalized source tables in research feed src/library and public/library. Review the TypeScript contracts in src/library/schema.ts and records.ts. Each profile includes references and links to events, with reciprocal navigation over directed relationships. Cities retain historical names and capital flags at sampled times. The compact indexes ship with search. Load profile details and the city table on demand. See LIBRARY.md for precision rules, original labels, exceptions, fact review and regeneration.

The historical series gains exact-year regional samples for 1816, 1835, 1850, 1863, 1875 and 1885. Never extrapolate or interpolate these. Keep the former nearest rule only in the 1886–2019 interval. The three settlement-only years 100, 500 and 1200 CE are outside political playback. Present supports a separate physical view and versioned Natural Earth edition. See src/library/maps.json and src/data/manifest.json. All geometry and observations share the existing equirectangular projection, wrapping and camera. Modern relief is an orientation aid at all dates. The reader remains independent of map availability.

scripts/expand.py builds regional and modern gzip JSON packs. It checks original input hashes, repairs invalid geometry and checks for unsplit dateline edges, rounds coordinates, derives anchors and retains selected original fields. scripts/library.py compiles dated links, settlement observations and references. scripts/library-audit.mjs supplements the existing coverage checks. Review research/coverage.json for field-level evidence, basic records, separate date types and unresearched categories. Never merge the observational counts into an identity count. No automated test certifies the validity of an interpretation.

## Thematic geography
[Layer architecture and evidence](docs/data/LAYERS.md) extends the statistical packs without duplicating the original series. The importer pins source editions, normalizes rounded points and simplified lines, creates explicit identifiers local to each edition and generates the grouping, legend and time indexes. The logical record and data adapter live in src/layers/data.ts. Layer feature IDs are local selection keys, never canonical historical identity. Events reference profile IDs and source URLs. src/layers/draw.ts uses the shared projection, src/Political.tsx reuses paths, and src/layers/Layer.tsx owns the keyed loading and accessible inspection lifecycle. src/layers/stops.json samples supported dates from the import. Gaps retain the chosen date. Exact observations on modern geography never create a contemporary political map for an earlier year.

## Visual records
See [VISUAL_ARCHIVE.md](docs/data/VISUAL_ARCHIVE.md). The selected source registry is research/visuals.json. The generated public/visual/index.json adds variant metadata and public/visual/index.bin carries its exact gzip equivalent. The shared lazy reader in src/visual/Room.tsx uses one promise per successful session and resets after a failed fetch. The underlying map remains mounted. Link by profile ID and exact dated event context. Region and era group related material, separate from creation and depicted dates. The audit reconciles pins, associations, licenses, file hashes and dimensions. It cannot adjudicate rights or historical interpretation. Use research/visual-coverage.json for the separate inventory.

The objects beside the globe are a small selection from the same archive. src/world/finds.json holds their names, dates, sizes and the direction the globe turns, public/finds holds the cut-outs, and the panel reads everything else from the archive. See the section on them in [VISUAL_ARCHIVE.md](docs/data/VISUAL_ARCHIVE.md).

## Phase 7 · shared comparison records
See [Comparison rules](docs/data/COMPARISON.md) for the URL contract, links and date selection. The workspace reuses the existing camera transform, polygons, layer packs, subject crosswalk, series loaders, profile readers and visual components. The shared promise registry only holds pending reads. A stable image pair ID indexes two dated, rights-bearing views in research/pairs.json. New pair images live under public/pairs. The audit generates research/comparison-coverage.json. Trace source units through the selected edition. Never derive a historical identity from a present reporting code or a settlement coordinate.

## Discovery

See [DISCOVERY.md](docs/data/DISCOVERY.md) for the lazy stop registry, evidence links, period conventions, context and session state. Regenerate research/discovery.json with Node 24 and scripts/audit8.mjs after changing a stop, route or referenced asset. Keep canonical profile, metric, source and artwork identities in their respective stores.

## Phase 9 extensions

AWMC uses signed dates in the regional pack registry, including awmc--60. Only positive Empire dates link to the Rome profile. Never resolve another date to an ancient estimate. Shared cached data powers selection and comparison. Pleiades and markets retain source-specific notes, and their illustrative dates select points only. Distinct place IDs, including reviewed scene links in src/compare/scenes.json, avoid substring inference at runtime. The study registry keeps MPD.PC separate from WDI and HIST.POP separate from present demographic series. Year-specific nulls remain gaps. Inputs, transformations and reimport instructions are in PHASE9.md. The original and adapted editions have different hashes.
