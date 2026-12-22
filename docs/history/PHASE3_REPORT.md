# Earth Through Time • Phase 3 review
12 December 2026 UTC · Historical entities, profiles and coverage expansion

**Status — ready for review with partial historical coverage.** Work resumed from the existing Phase 3 tree, including Phase 2's twelve maps. The project has reached the three initial numerical targets. No ancient or medieval political outlines passed the evidence and licensing review. Earlier points are separately labeled. Phase 4 has not started.

## Try the atlas

For a working copy, extract earth-through-time-phase-3.zip, install Node.js 24 LTS, and run `npm ci` and `npm run dev` from the project folder. Use the URL printed by Vite. For a production preview run `npm run build` and `npm run preview -- --port 4176`. The lightweight ZIP omits runtime maps.

1. Choose Political map on Present. Select a country and open Sources & legend. Switch back to the physical reference.
2. Choose 1914 and select Ottoman Empire. Open the full profile. Follow the link to Turkey, then use browser navigation or Return to map. A direct link such as /#/profile/ottoman opens the same subject in a fresh tab.
3. Search for Kemet or filter the directory for profiles without geometry. Open a dated settlement via Constantinople or 100 CE. Check the distinction between a point, a territory and missing evidence.
4. Compare 1850 with 1914. Toggle Cities & capitals. On a phone, switch between the three open sheet sizes and try the timeline while the sheet is collapsed.

## Delivery and identity

The existing React and TypeScript atlas now connects compact territorial context to a dedicated reader with identity, scope, origins, government, development, cities, dated events, consequences, links and expandable sources. Content varies with evidence. The reader has stable hash URLs. The underlying atlas stays mounted and inactive for reader navigation. Back and forward work in the same tab. Fresh links do not encode a camera.

Editorial IDs are independent of publisher keys. Reviewed links join historical entities to sampled places, periods and individual geographic observations. For example, a reused territorial code can refer to the Russian Empire, USSR or Russian Federation at different dates. Original terminology remains visible. A connection can record conquest, partition, diplomacy or political change. It does not automatically imply legal succession. See [identity, naming, cities and content review](../data/LIBRARY.md), [schema](../../src/library/schema.ts) and [runtime contracts](../../src/library/records.ts).

| Inventory | Result |
|---|---|
| Independently curated entity identities | 30 substantive profiles, comprising 19 historical scopes and 11 modern subjects |
| Profile geography | 17 linked to at least one political map, 13 without linked outlines |
| Catalog outside the profile count | 661 map index entries including repeated periods and provider groups. 633 have no profile link at any observation |
| Basic observations without profiles | 1,920 historical and 231 modern |
| Settlement identities | 79 distinct cities or sites. 65 have historical observations and 14 have modern observations only |
| City samples | 355 dated or edition-specific observations, including 335 capital flags |
| Documented events and relationships | 69 profile events and 11 directed links navigable from either subject |
| Images | Five licensed museum objects, 25 profiles without a visual |
| Historical politics | 18 snapshots, 2,021 feature observations, of which 61 are from six new dates |
| Modern political geography | 242 cartographic units from a separate edition |

The catalog contains 358 GW name/status groups, 61 European annual rows and 242 modern units. Adding them to profile totals would double count identities. A verified total of unique political entities across all centuries remains unknown. Modern provider types are 185 Sovereign country, 19 Country, 2 Sovereignty, 28 Dependency, 4 Disputed and 4 Indeterminate. The 242 features include non-sovereign units.

**Profile geography.** Africa 3, Middle East 4, Europe 6, Central Asia 1, South Asia 6, East Asia 3, Southeast Asia 1, South America 1, North America 4 and Oceania 1.

**Editorial eras.** Ancient 6, medieval 6, early modern 3, industrial 5 and modern 10. One principal region and era per subject aid discovery. These tags simplify longer histories. An open profile period and the chosen era tag answer different questions.

The [coverage inventory](../../research/coverage.json) tracks fields, cities, map observations, gaps, all fifteen categories and zero unresolved source references in the structural audit. Political context, cities and events are marked partial. Other category research remains open. See [profile inventory](../../src/library/profiles.json), [city index](../../src/library/cities.json), [dated city records](../../public/library/cities.json), [relationships](../../research/relationships.json), [event citations](../../research/events.json), [regional and modern manifests](../../src/library/maps.json) and [GW manifest](../../src/data/manifest.json).

## Geography and research

| Actual dates or release | Evidence and interpretation |
|---|---|
| 100, 500, 1200 CE | Seven approximate settlement samples from five Pleiades sites. Only Constantinople at the latter two dates. No political outlines |
| 1816, 1835, 1850, 1863, 1875, 1885 | New CShapes-Europe annual samples. Selected European units only, with 8, 10, 10, 11, 11 and 11 features respectively. Exact-year selection |
| 1 January 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010, 2019 | CShapes 2.0 GW series, 1,960 observations. Partial global legal geography. January 1945 precedes the end of the war |
| Present | Modern physical reference plus optional Natural Earth Admin 0 Countries 1:50m v5.1.1 from 12 May 2022. Populated Places v5.1.2 from 13 May 2022. Static releases |

The first observed historical location date is 100 CE. The first political map is regional in 1816. The last historical map is 2019. Modern boundaries generally depict de facto administration with exceptions. Flagged outlines signal unit-level uncertainty. Neither that treatment nor a solid line resolves sovereignty. Blank space indicates missing representation. Physical geography is modern throughout.

[ETH Zurich CShapes](https://icr.ethz.ch/data/cshapes/) provides the GW series by Schvitz et al. and the European series credited to Cederman et al. Both are distributed here under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep source and credit, changes, license and share-alike terms for adaptations. Use only noncommercially unless separate permission or replacement is obtained. The European series uses the provider's common CShapes terms and a pinned input hash. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) is public domain. [Pleiades](https://pleiades.stoa.org/help/using-pleiades-data) points are credited per record under CC BY 3.0. [The Met](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) provides five CC0 collection images. Preserve all three NOTICE files.

[Source registry](../../SOURCES.md) records versions, dates, original links, permissions, transformations and gaps. Mixed rights and lineage ruled out historical-basemaps for this use. Harvard ecclesiastical geography could not substantiate political borders. A checked AWMC map path did not provide a reusable edition. No acceptable political source was established for earlier periods in this review. The [71 editorial references](../../research/references.json) include museum, encyclopedia, national archive and diplomatic sources. Original summaries and internal historical review are separate from structural validation. No independent historian has certified this edition.

## Atlas behavior and Phase 2 refinements

- Kept Canvas 2D, shared equirectangular transform, modern relief, wrapped vectors and cached polygon paths. No external tiles. On-demand compressed polygons share the map camera with settlement points. Zoom-sensitive outlines, dashed flags, selection emphasis and collision checks protect small labels. Search and lists provide alternatives.
- The year picker handles 10,000 BCE to the current civil year without year zero. The nearest rule applies only within 1886–2019, with earlier ties. Requested and displayed years remain distinct. Early regional dates require exact matches. Playback uses discrete political dates, manual stop and four speeds. Failed loads clear stale boundaries and offer retry.
- Search combines historical names, aliases, dates, modern countries, profile-only entities, cities, and existing geographic places. Directory facets cover era, region, type and availability. Region applies to tagged records only. Dated observations determine marker visibility. A capital observation does not certify a continuous tenure.
- The narrower initial view fills more of the screen. Reset and zoom-to-fill retain the map proportions. The sheet supports closed, preview, partial and expanded states, buttons and touch gestures. A reproduced dropped tap immediately after a swipe was corrected on the handle. Whole ticks and selected-year positioning address clipped labels. Kept saved places, focus mode, keyboard and reduced-motion behavior.
- Preserved the Phase 1 and 2 parchment, muted colors, compass and serif hierarchy. Compared representative captures with their predecessors. Reader pages use editorial columns and captioned media. The 27 PNGs in earth-through-time-phase-3-screenshots.zip cover 1440×900, 1280×720, 820×1024, 390×844 and 360×800. See [capture list](evidence/screenshots.txt). Files include 1440-political, 1440-1914, 1440-regional, 1440-historical-cities, 1440-ancient-points, 1440-medieval-point, 1440-ottoman, 1440-profile, 1440-directory, 1440-search, 820-cities, 390-collapsed and 390-expanded.

## Verification and cost

Dependency check, TypeScript, Oxlint, catalog reproduction, coverage and validation, production build and **36 of 36 Chromium tests** passed on the final run (1.3 minutes). See [test log](evidence/tests.txt), [coverage](evidence/coverage.txt) and [isolated import](evidence/imports.txt). All 48 recompiled files matched byte for byte against the local source inputs. Earlier failures and fixes are recorded in PHASE3.md. Tests exercise navigation, selection, names, relationships, source links, dates, invalid inputs, map rendering, city behavior, sheet gestures, search, storage, playback, errors, keyboard paths, reduced motion and automated axe scans. Automation does not establish full accessibility.

[Measurements](PERFORMANCE.md) give timing definitions, WebKit results and limits. Single local Chromium runs transferred 860,594 and 749,420 initial resource bytes desktop and phone-sized, up 15,597 each from Phase 2. No initial detail or map pack requests. First paint was 132 and 316 ms. Modern map actions took 567 and 196 ms, 1914 took 334 and 134 ms, search 100 and 91 ms and profile 253 and 151 ms. Both WebKit smoke flows completed. Desktop WebKit's modern map took 1,608 ms. Firefox crashed creating a page in this environment. No Firefox pass, manual screen-reader certification, physical-device testing or real-network benchmarking is claimed.

## Handoff

The lightweight earth-through-time-phase-3-review.zip includes source, build configuration, lockfile, tests, schemas, scripts, inventory data, editorial content, notices, small illustrations, three two-feature samples and evidence. [Exclusions](../data/EXCLUSIONS.md) gives sizes and purposes. The runnable archive includes original runtime assets. Screenshots are separate. See [README](../../README.md), [rules](../../AGENTS.md), [vision](../../PROJECT_VISION.md), [roadmap](../../ROADMAP.md), [design](../../DESIGN_SYSTEM.md), [architecture](../../DATA_ARCHITECTURE.md) and [recovery log](PHASE3.md).

**Remaining work.** Prioritize a rights-cleared earlier GIS pilot, independent regional review and more sources for contested names, government changes, links and city dates. Detailed settlement biographies and systematic native names are incomplete. Thirteen profiles lack maps. Historical coverage is uneven, especially outside Europe before 1886. Retrospective provider labels, colonial context and unrepresented competing claims need further attention. Repeat Firefox, assistive technology and hardware checks, and profile WebKit rendering before increasing geographic density. Resolve CShapes rights before commercial use. Await explicit approval before Phase 4.
