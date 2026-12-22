# Earth Through Time · Phase 6 review

12 December 2026 · Historical Visual Archive and visual redesign

**259 distinct works, 30 illustrated profiles, 15 subjects and 10 regional groupings.** Open Archive and look up Mansa Musa. The map detail dates from 1375, decades after his pilgrimage in 1324. Its viewer separates those dates and leads to the Mali Empire profile. The Ottoman profile offers two different depictions of 1453, a manuscript in the gallery and a later painting on the timeline.

## What changed

- The searchable archive combines partial text search with five filters for society, profile era, region, subject and image type. A full-screen viewer supports a keyboard, related works, concise captions, uncropped images, profile links and expandable attribution. An unavailable image keeps its title. The collection index can be retried.
- Profile readers pair an opening image with a short introduction, a gallery where additional works exist, highlighted facts, linked topic strips and selected illustrations on the chronology. The underlying map remains mounted during reading. Existing narratives, sources, statistical tables, profile links and city observations remain available.
- World highlights the population observation and adds dated visual context when available. Indicators retain all 49 series, definitions, tables, rankings and chart exploration. Topic strips open the visual collection independently of the study date. A thematic illustration supplies context only.
- Population bands and legend text have stronger contrast. Marker groups use zoom-sensitive bins and a second proximity check. Expanded hit targets favor the nearest group. Fit-world preserves the projection and uses spare vertical space on tall screens for a gallery shortcut. Mobile panels retain folding controls. The compass is hidden when it would overlap the fitted phone shortcut.
- Seven contextual works link to the six mapped event years 330, 1204, 1324, 1453, 1521 and 1644 CE. Selected city panels and four port cities have dated context. The port-city images cover Karachi, Shanghai, Tokyo and Sydney in Australia. Numerical map panels retain charts and values.
- The parchment, relief, original compass and serif headings remain. The collection and reader use five era accents. Media is delivered locally on demand, with progressive image sizes and a shared compressed index.

## Collection and coverage

The 259 works include 118 museum objects, 38 modern photographs, 29 sculptures, 23 paintings, 19 prints, 14 textiles, nine historical photographs, four manuscripts, two mosaics, two later interpretations and one map. The five previously integrated Met reproductions are outside these counts. There are 228 profile-linked works and 31 independent records. Mali has one linked work, Qing China has 20. See [per-profile counts and event associations](../../research/visual-coverage.json).

| Subject | Works | Subject | Works |
|---|---:|---|---:|
| Politics | 13 | Population | 1 |
| Economy | 2 | Trade | 5 |
| Cities | 17 | Infrastructure | 10 |
| Science | 4 | Conflict and diplomacy | 5 |
| Culture | 86 | Everyday life | 84 |
| Health and education | 2 | Environment | 13 |
| Energy | 3 | Agriculture | 7 |
| People and events | 7 | **Total** | **259** |

Regional associations include Europe 43, Middle East 41, Africa 37, South Asia 36, East Asia 33, North America 31, Central Asia 11, Oceania 11, Southeast Asia 10 and South America 6. The profile era groups are Ancient 57, Medieval 54, Early modern 50, Industrial 36, Modern 31 and Other periods 31. A society's era differs from the production date of a later image. A work associated with a transregional polity can have a different production region. Yuan material in the Mongol collection is identified as dynastic context.

## Sources and reuse

[The Cleveland Museum of Art](https://www.clevelandart.org/open-access) supplied 208 CC0 works. The other 51 are attributed individually through [Wikimedia Commons](https://commons.wikimedia.org/). Combined terms cover 211 CC0, 16 public domain, four CC BY and 28 CC BY-SA works. Consult the exact version, credit, creator, conversion note, source and terms for each work in the [registry](../../research/visuals.json) and [delivery index](../../public/visual/index.json). Preserve attribution, modification notices and same-license terms as applicable, including for screenshots. [Acquisition and interpretation](../data/VISUAL_ARCHIVE.md) details the workflow. CShapes CC BY-NC-SA 4.0 and population density CC BY-NC-SA 3.0 IGO restrictions remain. No commercial clearance for the complete atlas is implied.

## Delivery and reproducibility

The 595 fingerprinted WebPs total 41,478,458 bytes. The 259 thumbnail files total 3,988,978 bytes, 259 middle sizes total 23,174,656 and 77 larger variants total 14,314,824. Width ceilings are 360, 900 and 1800 pixels. The 305,132-byte metadata index becomes 54,105 bytes in its gzip pack. No high-resolution image is required to start the map.

The [importer](../../scripts/visuals.mjs) checks pinned input hashes. A separate cached-source rebuild reproduced the inventory, derivative hashes and gzip payload. The [asset audit](../../scripts/audit-visuals.mjs) reconciles the registry, profile and event links, declared credits, variant dimensions, bytes and hashes. A fresh install from a full packaging rehearsal passed the audit and production build. A fresh network acquisition of every source was not completed. Some requests were throttled or stalled. The full ZIP includes all runtime derivatives.

## Quality checks and performance

- The production build, TypeScript, Oxlint, dependency inspection, historical and statistical coverage checks and visual validation all succeeded. [Final Chromium run](evidence/tests.txt) completed **58 of 58** in 2.7 minutes, covering the original 50 cases and eight new cases. The final run includes the repaired port-cluster hit regression.
- Browser coverage includes filters, empty results, keyboard and focus, attribution, retries and failed images, a linked event, timeline and World illustration, all 30 lead images and source links, plus automated accessibility checks. WebKit 27.2 completed map, profile, gallery and keyboard viewer smoke checks at both widths. Firefox 162.0 crashed during page creation, leaving compatibility unverified.
- [30 PNG captures](evidence/phase6-captures.txt) cover archive browsing at 1440 × 900, 1280 × 720, 820 × 1024, 390 × 844 and 360 × 800, plus representative viewer, profile, timeline, World, series and layer views. Measured containers had no horizontal overflow. The screenshots are distributed separately. Viewport emulation does not establish physical-device accessibility.
- [Measurements](PERFORMANCE.md) compare single local samples of the Phase 5 and 6 builds. No archive requests occurred on the initial map. Chromium initial resource bodies increased by 390 bytes at both sizes. Phase 6 first paint was 188 ms desktop and 160 ms phone. The profile heading took 450 and 218 ms compared with 224 and 100 ms previously. First art took an additional 183 and 389 ms. Gallery first-image times were 920 and 917 ms. Pan took 126 and 65 ms, zoom 87 and 107 ms. The measurements support no blanket speed claim.

## Limits and handoff

The collection favors art and everyday objects. Demographics, health, South America and several profiles have sparse coverage. There is a single map and no dedicated set of engineering diagrams or independently verified architectural reconstructions. No generated artwork was added. The five accent groups follow the existing taxonomy, with no separate prehistoric or classical theme. Many city, infrastructure, timeline and dashboard selections have no close visual match and keep their prior content. The era filter uses the associated society rather than an image creation-date range. The viewer preserves archive filters in the route but individual open images have no separate shareable URLs. Source attributions and chronology can change. Automated validation does not establish their historical truth.

Use the [README](../../README.md) for launch and verification. The review archive contains the code, tests, documentation, pinned registry, eight thumbnails, data samples, inventories, credits and evidence. It omits runtime packs, most images, prior captures, dependencies and generated builds. [EXCLUSIONS.md](../data/EXCLUSIONS.md) lists sizes and purposes. The full ZIP includes runtime data. The screenshot ZIP includes credits. Phase 5’s review is preserved as PHASE5_REPORT.md. Work stops at Phase 6.
