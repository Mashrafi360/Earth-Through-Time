# Earth Through Time · Phase 9 review

**Expanded coverage delivered in part.** This release adds the atlas’s first political reconstructions before 1816. They are regional Roman extents. Medieval exploration gained city and trade evidence, but no medieval state boundaries cleared the evidence and redistribution checks. Phase 10 has not started.

## Try the atlas

Select **117 CE** and open **Roman Empire**. In Compare, use **Empires** for the two dated outlines or **Places** for Rome and its regional comparison link. Switch the infrastructure layer to Roman roads and find Via Aurelia. At **1200 CE** select historic trading centers and explore Quanzhou. For an illustrated experience try **Builders without mortar** in Discover, the Great Zimbabwe profile, or Columbia Glacier in Then & now. See [setup and routes](../../README.md).

## Inventory

| Content | Phase 8 | Phase 9 | What changed |
|---|---:|---:|---|
| Historical political dates | 18 | 21 | Three regional reconstructions, distinct from modern reference |
| Substantive profiles | 30 | 38 | Eight ancient or medieval accounts with linked art |
| Profile milestone entries | 69 | 87 | 18 additional dated milestones |
| Distinct indexed events | 64 | 82 | Shared events are counted once |
| City and site identities | 79 | 281 | 160 modern additions, 34 Roman-period examples, eight trading centers |
| Statistical indicators | 49 | 51 | Population and GDP per person reconstructions |
| Statistical observations | 448,203 | 503,306 | 55,103 supplied values including published world rows |
| Archive works | 259 | 542 | 272 Cleveland Museum of Art records and 11 Commons views |
| Image comparisons | 9 | 16 | Seven paired satellite sequences |
| Discoveries including projects | 40 | 84 | 26 approximate pins and 58 textual locations |
| Engineering projects | 16 | 22 | Six additional works, including Borobudur and the Sydney Opera House |
| Journeys | 10 | 22 | New thumbnail navigation and 12 sequences |
| Connected histories | 8 | 15 | Seven new linked narratives |

These are inventory counts. Sites can have multiple observations and stories reuse stops. Multiple variants of one artwork count once. The 32 comparison reproductions are separate from the archive. The [previous report](PHASE8_REPORT.md) and [validation output](evidence/coverage.txt) give context.

### Geography and interpretation

- **60 BCE** shows the Roman Republic. **117 and 200 CE** show the Roman Empire. Dates are exact selection keys for approximate reconstructions. Searching a different ancient year never borrows an outline. Unfilled areas lack coverage. The base relief is modern.
- **1816, 1835, 1850, 1863, 1875 and 1885** cover selected European units. **1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019** use January CShapes observations. The 21 dates have 2,024 historical feature records in total. Present retains Natural Earth 5.1.1.
- **1,134 road and 49 aqueduct segments** provide a period overview. Both Roman Imperial dates show the same composite. It cannot establish exactly when a road opened. **Eight centers** at 1000, 1200 and 1500 CE illustrate Silk Road, maritime, Mediterranean and West African exchange. Points use modern geographic anchors. No straight lines were inferred between trading cities.
- **107 of the 281 places** have historical evidence. The 174 others are modern references. The 557 observations include period examples. A confident Roman location attestation is displayed at the illustrative date 100 CE. It cannot establish occupation or the exact name in that year.
- Sumer, Aksum, Great Zimbabwe, Songhai, Srivijaya, Majapahit, the Timurid dynasty and Chimú now have profiles. [Editorial inputs](../../research/phase9-profiles.txt) give sources and summaries. The 38 profiles include six each in Africa, South Asia and Europe, five Middle Eastern, four North American, three each in Southeast and East Asia, two each in Central Asia and South America, and one in Oceania. Twenty profiles have no linked political outline.
- **Maddison Project 2023** adds 20,840 per-person GDP estimates across 165 reporting codes from 1 to 2022 CE, in international dollars at 2011 prices. **Historical population** adds 34,263 observations across 213 codes from 100 to 1949 CE. Dates and area availability vary. Inspect the gaps in India’s reconstruction around 1820. Source values remain distinct from World Bank measures. No new national estimates are attached to historical empires. The layers use the existing modern reference crosswalk.

### Visual and source improvements

Journey stops show a numbered visual progression. Responsive frames reduce unused image space. The profile reader prioritizes the lead illustration, compact topics and expandable background. Year-aware labels, density checks and adjusted point framing keep Constantinople visible alongside the 1200 trade examples. Mobile comparisons wrap controls. Reviewed links connect 38 works with 21 place timelines. Artwork dates remain independent of city dates. Every substantive profile has linked material. A museum object is evidence of its subject and context, not a reconstruction of the entire society.

The 13 shared image frames have sliders. Three differing viewpoints remain side by side. New pairs cover Columbia Glacier, Athabasca oil sands, Hobet mine, Mount St. Helens, Yellowstone, the Mesopotamian marshes and the Yellow River delta. No quantitative inference from color alone is intended.

Every engineering stop links an additional reference. SMEC documents the Padma crossing. UNESCO listings, architectural sources, Britannica and the European Southern Observatory support specific site and project claims. Some construction facts still depend on secondary accounts.

## Rights and reproduction

The [source registry](../../SOURCES.md), [import workflow](PHASE9.md), [raw pins](../../research/phase9.json), [Pleiades records](../../research/pleiades9.json), [indicator registry](../../research/indicators.json), [visual credits](../../research/visuals.json) and [pair metadata](../../research/pairs.json) are part of the handoff. Preserve the public notices and individual credits.

- Ancient World Mapping Center GeoJSON, after the Barrington Atlas and © OpenStreetMap contributors, is adapted under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Keep the machine-readable adapted databases available with attribution and share-alike terms. Pleiades attribution is per record under CC BY 3.0. Natural Earth is public domain.
- Maddison, HYDE and Gapminder extracts via Our World in Data use CC BY 4.0. See [citations](../../public/series/NOTICE.txt). Country studies and reconstructed area definitions matter for interpretation.
- New collection images include CC0 museum works, attributed CC BY and CC BY-SA photographs. NASA Earth Observatory sequences are used for factual editorial comparison with source-specific credits. Retain the original terms with derivatives.
- Both ETH CShapes series still carry CC BY-NC-SA 4.0 obligations. No equivalent commercial substitute was established. Preserve earlier dataset conditions including FAO-related restrictions. The complete project has no blanket commercial clearance.

## Outstanding coverage

The profile, image-pair and project totals remain short of the flexible targets. Profiles often have one primary synthesis and selective topics. Regional representation, especially Oceania and South America, remains uneven. Most new city records are modern. Modern photography and museum objects outnumber reconstructions. Roman evidence does not extend to global antiquity. Undated shading, unclear republication rights and insufficient provenance excluded other candidate borders. Earlier transcontinental route geometry, extended historical rail networks and most pre-1960 indicators beyond population and output remain open. See [research decisions](../../SOURCES.md) and [backlog](../../ROADMAP.md). Automated checks cannot establish historical truth.

## Final verification

- [82 of 82 Chromium tests passed](evidence/tests.txt) in 5.0 minutes against the production build. Tests include all earlier phases, keyboard navigation, automated accessibility scans, unsupported dates, playback, failures, profile galleries, trade and infrastructure periods, both new series, comparison history and narrow screens. The first development run identified out-of-date assumptions about blank Roman maps, image-pair totals and the CE failure label. An earlier focused run exposed the 1200 camera issue. All were resolved before the final run.
- [Dependencies](evidence/dependencies.txt), [TypeScript](evidence/typecheck.txt), [lint](evidence/lint.txt), [production build](evidence/build.txt), [data audits](evidence/coverage.txt) and [Python lint](evidence/phase9-python.txt) passed. The [44 raw input pins](evidence/phase9-inputs.txt) matched locally available downloads. A [scratch reimport](evidence/phase9-reimport.txt) found no changed content for the new geography, study and place records. [Release counts](evidence/phase9-baseline.txt) were checked against the Phase 8 package.
- [Touch sweep](evidence/phase9-touch.txt) decoded 84 images and traversed 37 sequences at 390 px with reduced motion. [Network selections](evidence/phase9-networks.txt) exercised Via Aurelia, Quanzhou and Timbuktu.
- [Chromium](evidence/phase9-chromium.txt) and [WebKit](evidence/phase9-webkit.txt) exercised 1440×900, 820×1024, 390×844, 360×800 and 1280×720. The two extra widths covered the frontier map, search and Discover. WebKit needed a literal IPv4 local address after localhost timed out. [Firefox](evidence/phase9-firefox.txt) crashed during new-page creation. No Firefox result, physical-device or manual screen-reader verification. The tablet sheet can sit close to selected markers. Use its collapse control to inspect crowded labels.
- The lightweight ZIP contains the source, notices, research files, data samples, tests and results. [Exclusions](../data/EXCLUSIONS.md) records omitted paths, sizes and purposes. The complete offline source package retains the large assets. The separate screenshot archive contains 34 Chromium PNGs plus credits.


## Performance against Phase 8

A fresh build of the Phase 8 ZIP used the same lockfile and browser. Each column reports one local run in milliseconds unless marked. See [protocol](PERFORMANCE.md). This test does not establish changes on physical devices.

| Measurement | Phase 8 desktop | Phase 8 phone | Phase 9 desktop | Phase 9 phone |
|---|---:|---:|---:|---:|
| Initial resources, bytes | 869,032 | 757,858 | 874,575 | 763,401 |
| First contentful paint | 220 | 204 | 136 | 196 |
| Modern map ready | 515 | 382 | 533 | 193 |
| Atlas pan | 110 | 50 | 126 | 50 |
| Atlas zoom | 178 | 78 | 100 | 61 |
| Profile text | 248 | 172 | 181 | 156 |
| Profile with image | 543 | 538 | 544 | 489 |
| Gallery first image | 930 | 929 | 917 | 915 |
| Gallery resources, bytes | 538,361 | 538,361 | 591,913 | 591,913 |
| Comparison maps | 926 | 907 | 925 | 897 |
| Linked pan | 117 | 67 | 82 | 67 |
| Linked zoom | 80 | 65 | 82 | 65 |
| Image slider | 50 | 48 | 50 | 149 |
| Empire playback | 4,687 | 4,810 | 4,709 | 4,749 |
| Search · Ottoman Empire | 73 | 44 | 58 | 70 |
| Search · Mali Empire | 22 | 17 | 23 | 32 |
| Discover hero | 417 | 851 | 431 | 400 |

[Search](evidence/phase9-find.txt) · [Previous atlas](evidence/phase9-repeat-8.txt) · [New atlas](evidence/phase9-repeat-9.txt) · [Previous comparison](evidence/phase9-interact-8.txt) · [New comparison](evidence/phase9-interact-9.txt)

Both initial loads increased by 5,543 bytes, below 1%. No visual catalog or comparison data was requested at startup. Archive entry now requests 53,552 more bytes in the matched runs, consistent with a larger catalog and 19 image-related requests in each. Desktop profile text rendered sooner, but decoding took longer and total time was within 1 ms. Phone profile time including art fell from 538 to 489 ms. Phone search increased by 26 and 15 ms in this sample. Keep measuring the enlarged city index.

The phone slider took 149 ms in the matched run but 50 ms in the [other Phase 9 run](evidence/phase9-compare.txt). Linked phone zoom took 65 ms versus 394 ms in the other run. This variability warrants repeated physical-device measurement before claiming either a regression or a sustained gain. Both comparisons loaded two geography packs. The [other atlas run](evidence/phase9-atlas.txt) also shows timing and resource variation. No map engine change was made.

**Handoff.** Review the scope and screenshots before considering further work. The next phase is pending explicit approval.
