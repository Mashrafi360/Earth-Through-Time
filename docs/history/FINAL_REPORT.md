# Earth Through Time · Phase 10 final assessment

13 December 2026 · [Setup](../../README.md) · [Coverage by date, region and civilization](../data/COVERAGE10.md) · [Methods](PHASE10.md) · [Source registry](../../SOURCES.md) · [Timings](PERFORMANCE.md)

**Ready for noncommercial technical and historical review under the included terms. Public release remains conditional.** The atlas now has political estimates at 21 dates between 200 and 1816 CE, where Phase 9 had none. Historical coverage remains partial. Firefox could not open a page in this environment. Commercial reuse of the complete collection is restricted. No critical application failure was found in the final Chromium suite or the WebKit checks.

To see what changed, open **3000 BCE**, select the Indus Valley and inspect how the cultural extent differs from the nearby political estimates. Compare **750 CE** with **1250 CE**, then follow the Mughal selections in Empires. In Discover, open **Carved, stacked, afloat** and follow the stop at Nan Madol. Try the Larsen B sequence in Then & now to see two dates within the same year.

## Ten-phase inventory

Phase | Status at handoff | What was checked
--- | --- | ---
1 · Foundation | Implemented | React and TypeScript shell, modern physical relief, camera, search, saved places, focus, guide, layers, keyboard and failure states
2 · Dated atlas | Functional, uneven geography | 50 dated selections, date input without year zero, discrete playback, cached overlays, region selection and sources. Present uses a separate Natural Earth 5.1.1 reference from May 2022
3 · Library | Selective | 81 sourced profiles, 11 explicit relationships, 289 cities and sites, directory, contextual panels, deep links, return to map
4 · Information | All 15 categories represented, uneven depth | 51 indicators, 503,306 observations, World, indicator trends, rankings, tables, notes, missingness and comparability checks
5 · Thematic atlas | All 11 families, partial dates | Political, population, economy, trade, cities, infrastructure, technology, environment, energy, agriculture and events. 212 matched reporting areas out of 242 modern map units. Availability varies by metric
6 · Visual archive | Implemented | 595 works, filters, related profiles, credits, focus return, image failures and 1,404 optimized variants
7 · Transformation | Implemented where evidence allows | Linked maps, societies, trends, 25 photo pairs, place history, empires and 10 curated changes
8 · Discovery | Implemented | 95 discoveries including 33 projects, 25 journeys, 16 connections, preferences, session shuffle and links
9 · Expansion | Extended by this release | Roman geography, site evidence, networks, long statistical series, additional pictures and editorial examples retained
10 · Audit | Delivered with open gates | Regional historical coverage, visual and mobile refinements, rights review, regression tests, source checks and repeat performance measurements

## Historical change since Phase 9

Measure | Phase 9 | Phase 10
--- | ---: | ---:
Dated map selections | 21 | 50
Selections strictly between 200 and 1816 CE | 0 | 21
Profiles with concise narratives | 38 | 81
Profiles linked to mapped records | 18 | 65
Profiles with a visual | 38 | 81
Milestone entries / topic notes | 87 / 41 | 173 / 84
Sites with historical evidence / total | 107 / 281 | 115 / 289
Place observations | 557 | 572
Works / image pairs | 542 / 16 | 595 / 25
Discoveries / projects included | 84 / 22 | 95 / 33
Journeys / connections | 22 / 15 | 25 / 16

The 43 new accounts include two dated milestones, an illustrated subject and a question with historical context. They are concise starting points. Early profiles increased from 8 to 27, medieval from 12 to 32 and early modern from 3 to 7. The 5 industrial and 10 modern accounts remain. Africa has 11 profiles, the Middle East and East Asia 15 each, Europe and North and South America 7 each, South Asia 10, Southeast Asia 4, Oceania 3 and Central Asia 2. Regional tags are editorial groupings. No equivalence between a present state and an earlier culture is assumed.

[Full audit](../data/COVERAGE10.md) compares every profile, region, category, selected year and new survey label against the unmodified Phase 9 archive. [Machine-readable evidence](../../research/audit10.json) records source and topic counts. An association with a map is broader than sovereign control. Profiles without geometry remain readable. The 11 explicit relationships were preserved. Many entities still lack detailed succession, government and capital histories. The 174 sites without a historical observation must not be projected back in time.

### What the new maps establish

The [Cliopatria research dataset](https://doi.org/10.1038/s41597-025-04516-9) supplies 29 selected years, including all eleven requested research targets. The new packs contain **593 political estimates, 29 settlement group observations and 20 cultural extents** across 508 distinct source rows and 156 labels. The last two classifications are excluded from the political count. Observations repeat over time. These numbers do not count independent countries.

Period | New survey dates | Examples and limits
--- | --- | ---
BCE | 3000, 2500, 1500, 1000, 500, 300, 200 | Early Egypt, Elam, Achaemenid and Maurya estimates. Indus geography is cultural. Sumerian and Greek city groups do not imply a single ruler
1–200 CE | 1 | Selected early states and communities. The separate Roman reconstructions at 60 BCE, 117 and 200 CE remain
300–1000 CE | 300, 500, 650, 750, 900, 1000 | Gupta, Sasanian, Aksum, Byzantine, caliphal, Asian and American evidence. The overlapping 750 transition cannot resolve a day of transfer
1100–1500 CE | 1100, 1200, 1220, 1250, 1280, 1350, 1400, 1450, 1500 | Mongol, European, West African, Khmer, Bengal, Aztec and Andean records. Maya groups remain distinct from imperial estimates
1550–1800 CE | 1550, 1600, 1650, 1700, 1750, 1800 | Selected Mughal, Safavid, Ottoman and Southeast Asian territories. Large parts of the world remain unassessed
Later series | No change | Six European dates from 1816–1885 and twelve January surveys from 1886–2019. The modern edition does not give live borders

The regional data address the long gap at specific dates. An empty area has no selected evidence. It cannot establish absence of settlement, sovereignty or influence. No inferred intermediate boundaries. Political selections before 1886 require exact atlas dates. The later January series uses its documented nearest-year policy within range. Relief is modern. Pacific political geography, older settlements, early American and African records, contested areas and changes within a year still need specialist review. The coverage target back to 10,000 BCE remains open. Even when a source polygon continues past a profile's focus, the crosswalk can stop earlier. Historical interpretations and state labels require human review beyond geometry checks.

The new site entries use separate period citations and approximate landmark positions. Earlier city evidence was preserved. No universal independent redating of prior sites or authoritative verification of every engineering dimension was possible. The archive grew by 53 works. Modern photographs and later representations retain their own dates. Scene reconstructions, ordinary households and some regions remain thinly represented.

## Experience and engineering

The existing canvas and editorial shell remain. The earliest sparse maps open on the relevant region, with shorter labels and leader lines. Estimated and grouped outlines have distinct patterns, text labels and accessible lists. The full atlas, comparison maps, place histories and empire controls share the dated selections. A narrower two-row header preserves labeled destinations. Panels collapse for touch browsing. Gallery credits, topic details and statistics remain available through disclosure. Journey progress uses linked imagery and places. Twenty image pairs use a common frame. Five use separate views. Three within-year comparisons retain calendar dates. Slider values are bounded, and navigating back restores the comparison.

The import verifies pinned source input, repairs and simplifies polygons, checks conversion loss and preserves intervals. The additional compressed packs total 748,158 bytes, fetched when needed. Indexed links and a bounded query cache reduce repeated work. No new geographic runtime or backend was introduced. The full package carries the data. Rebuilding from upstream originals requires the referenced acquisition caches or original downloads.

## Verification and release gates

Check | Observed result
--- | ---
Production, TypeScript, lint and validation | Passed. See evidence/build.txt, typecheck.txt, lint.txt and coverage.txt. The audit covers map packs, profile and city references, studies, thematic layers, artwork, pairs and discovery
Final Chromium regression | **85 passed in 4.7 minutes**. Includes all 29 new inventories, profile galleries, all photo pairs, unavailable dates, rapid changes, search, history, saved places, failed resources, storage and mobile tests. See evidence/tests.txt
Browser sweeps | Chromium 156 and Playwright WebKit 27.2 completed production paths at 1440 × 900, 1280 × 720, 820 × 1024, 390 × 844 and 360 × 800. The two smaller sweeps at 1280 and 360 exercised a narrower route set. WebKit used supplied libraries with host validation skipped. The full 85-test run was Chromium only
Final framing and touch | Both engines passed touch, keyboard, dates, layer, slider and history checks at 1440, 820 and 390. The separate mobile discovery sweep covered 95 images and 41 sequences. See evidence/focus10.txt, focus-webkit10.txt, touch10.txt and highlights10.txt
Firefox | **Unverified**. Browser launched, content process exited on signal 11 during page creation following read-only uid_map errors. Software rendering did not resolve the failure. No application URL loaded. Repeat on a compatible host before release
Accessibility | Selected axe checks including WCAG 2.0 and 2.1 A/AA tags, keyboard and focus, image credits, accessible tables, reduced motion, touch emulation and responsive layouts passed their tests. No physical-device testing, manual screen-reader certification or WCAG 2.2 AA conformance claim
Resource integrity | 1,672 public files matched the production copy. Local CSS URLs resolved. 595 archive originals and 50 pair images matched recorded hashes. 182 profile and discovery links returned HTTP 200 after redirects. This does not verify every external URL or prove source accuracy
Source observations | All 503,306 stored values matched the source extracts, with 6,000 genuine World Bank zeros and 205,200 absent cells distinguished. Historical reconstructions retain their publication basis and geographic limits
Security | Full and production npm audits reported zero known vulnerabilities. A targeted scan of 48 application modules found none of the listed unsafe sinks or beacon calls. No matches for the tested credential patterns in 457 text files. This is limited static evidence. No production host security policy, penetration test or exhaustive secrets audit
Rebuild | After adding final rights notices the production HTML and every tested JS, CSS and font file matched the previous build by SHA-256. See evidence/rebuilt10.txt and inputs10.txt

The initial suite caught a stale fixed collection count. It now tests the intended named destination. One WebKit capture timed out during a concurrent rebuild. The stable-build retry passed. Capture scripts now wait for decoded artwork in the additional views. See the separate 77 PNGs for representative screens, including new maps, selection, directory, search, archive, profiles, charts, comparisons, discovery, projects and journeys.

### Performance

Two local runs per build and width, rounded means in milliseconds. See [full method and timing table](PERFORMANCE.md). No archive or comparison requests at atlas startup. The desktop encoded initial resource total rose from 874,575 to 885,502 bytes. Phone JS heap samples rose from 3.61 to 5.09 MB. These are emulated viewports, with noisy results and no device-level memory measurement.

Experience | Desktop 9 → 10 | Phone 9 → 10
--- | ---: | ---:
First contentful paint | 340 → 232 | 162 → 236
Political canvas | 827 → 571 | 545 → 212
Ottoman profile through artwork | 644 → 616 | 658 → 552
First search | 98 → 72 | 74 → 100
Comparison maps | 1,062 → 1,007 | 702 → 970
Divider key step | 72 → 50 | 58 → 66
Empire playback through 1914 | 4,793 → 4,840 | 4,779 → 4,767
Discover through hero | 906 → 682 | 682 → 669

Mobile comparison opening, search, initial paint, gallery latency and heap remain concerns. Both phone runs opened the comparison more slowly. The comparison chunks grew by 14,781 uncompressed bytes and the pack count stayed at two. These observations warrant physical-device profiling before rollout.

## Permissions and distribution

- [Cliopatria revision 0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256) is CC BY 4.0. Preserve the authors, methods, link, license and adaptation notice. Later annual intersections were evaluated and lack the same day-specific and political fields as the existing series. See [research notes](PHASE10.md).
- [ETH CShapes](https://icr.ethz.ch/data/cshapes/) data and the European derivatives remain CC BY-NC-SA 4.0. Retain the notices, including capital and library derivatives. The density product has FAO noncommercial share-alike terms. Commercial clearance requires permission or suitable replacements.
- AWMC Roman selections and transport databases carry ODbL obligations. Preserve attribution, access to derived databases and share-alike requirements. Natural Earth is public domain. Pleiades requires contributor credits. Statistical extracts keep their original upstream citations and licenses.
- All 509 Cleveland works matched the original CC0 fields. The 86 Commons works carry per-file credits. NASA editorial conditions apply to 42 comparison photographs. Retain the separate credit and license terms for the other eight. Font and icon texts matched installed packages. React and bundler notices ship locally. See [registry](../../SOURCES.md), evidence/rights10.txt and the seven dataset notices. The review is not legal clearance.

Keep the full project for runtime use. The review ZIP includes original code, manifests, tests, logs and representative samples. [Exclusions](../data/EXCLUSIONS.md) lists omitted assets and sizes. The screenshots have a separate archive with credit material. The original workspace and previous releases were preserved. Remaining release gates are recorded in [ROADMAP.md](../../ROADMAP.md). Work stops at Phase 10.
