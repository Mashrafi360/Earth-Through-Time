# Earth Through Time · Phase 8 review

**Discover and Journey Mode are implemented with selective coverage.** Open `/#/discover` from the running full project. Choose a region and try Surprise me, or follow **Across the water** from boats to bridges. The lightweight review ZIP contains source and samples only. For setup see [README](../../README.md). The previous review is [preserved separately](PHASE7_REPORT.md).

## Experience and scope

- **40 distinct illustrated discoveries** include **16 engineering projects** and 24 other curiosities. Surprise me draws from eligible records with session repeat protection. Region, era and subject can be combined. Empty results offer a reset.
- **10 journeys** contain 39 stop placements. Explore river crossings, stone construction, the Bengal delta, agriculture, transport, political imagery, leisure, records, science and landscape engineering. Jump to a stop, step back or ahead, follow the URL or return to the atlas.
- **8 Connected History stories** offer paired, selectable nodes. Constantinople, Angkor, goldwork, canals, irrigation, transport speed, independence and power generation show documented changes or thematic associations. The sequences reuse discovery records.
- **16 projects** cover the Great Pyramid, Hadrian’s Wall, Constantinople’s walls, Hagia Sophia, Angkor Wat, Bayon, Templo Mayor, Machu Picchu, Tower Bridge, Grand Central, Sydney Harbour Bridge, Tarbela, the Dhaka assembly building, Three Gorges, the Large Millimeter Telescope and Padma Bridge. Three entries share a proportional dimension diagram.
- 36 entries connect to 20 profiles. Related destinations use profile, place, date, layer and subject context. Archive links, matched photographs, infrastructure views, geographical comparison and national urban share appear when supported. The date of an image may differ from the event or construction date.

## Coverage

| Group | Counts |
|---|---|
| Editorial region | South Asia 8, East Asia 7, Africa 6, Europe 5, North America 4, Oceania 3, Southeast Asia 2, West Asia 2, South America 2, North Asia 1 |
| Period | Ancient 6, medieval 7, early modern 3, industrial 7, modern 17 |
| Subject | Engineering 16, daily life 5, food and farming 4, travel 4, power 3, inventions 2, trade 2, cities 2, landscapes 2 |

20 stops show an approximate reference point on modern terrain. The other 20 retain their text locations without a pin. Geographic controls use existing data. No new political boundaries or reconstructed routes. Representative years for broad periods are navigation aids. Project links to infrastructure inventories cannot establish historical operating dates. National urban share provides context only.

## Evidence and rights

See [resolved inventory](../../research/discovery.json), [reader conventions](../data/DISCOVERY.md) and [registry](../../SOURCES.md). All 40 illustrations are distinct existing assets, 37 archive objects and three comparison photographs. Preserve each original credit, modification note and license in public/visual/index.json and research/pairs.json. The collection has mixed rights. CShapes derivatives remain CC BY-NC-SA 4.0 with no commercial clearance. Keep the layer-specific density restrictions. Four city anchors use public-domain Natural Earth. World Bank urban share uses the existing series and attribution.

Project facts and approximate anchors reference individual English Wikipedia pages. Ten project entries also link to UNESCO, Britannica, national museum or operator material. The Constantinople walls, Templo Mayor, Tarbela, Dhaka Assembly, telescope and Padma entries still lack a second institutional reference. Some corroboration is site-level. No claim of independent verification of every dimension. See [roadmap](../../ROADMAP.md) for source diversity and dated scene gaps.

## Earlier issues and performance

Profiles collapse longer facts and references. Place timelines gain dated imagery. Mobile comparison controls wrap and stack. Map labels reserve wider collision space. Full image credits are expandable and now close when a different stop opens. The screen captures show no horizontal overflow in the measured header and Discover containers. The profile loader starts shared work earlier, but observed profile image times remain higher than the previous median.

Chromium desktop, tablet and phone reached the first Discover image in 789, 562 and 567 ms respectively. Initial resource totals increased by 899 bytes at desktop and phone, with zero initial Discover or visual requests. WebKit desktop first entry took 2904 ms. See [performance](PERFORMANCE.md) for method and regressions. These are single local samples.

## Verification

- Dependency check, TypeScript, lint, coverage and production build completed. [Full Chromium run](evidence/tests.txt) passed 76 of 76 tests in 4.4 minutes, including earlier phases.
- A separate touch sweep exposed the persistent credit disclosure. After correcting that and filtering unrelated recommendations, the production rebuild, typecheck, lint and discovery audit passed. [Focused Chromium run](evidence/phase8-final.txt) passed 7 of 7 in 22.9 seconds, including automated accessibility checks at 360, 820 and 1440. The full suite predates those final two changes.
- [Final touch verification](evidence/phase8-touch.txt) passed all 40 image, link presence, pin, width and disclosure checks and all 18 sequences at 390 with reduced motion. Automated checks cannot establish historical truth or complete accessibility.
- [Chromium](evidence/phase8-chromium.txt) and [WebKit](evidence/phase8-webkit.txt) smoke captures covered widths of 360, 390, 820, 1280 and 1440. Twenty Chromium PNGs are distributed separately with credits. Firefox, physical devices and assistive technology sessions remain unverified.

## Handoff

The review package contains code, build configuration, tests, evidence, manifests, source references and representative data and media samples. [Exclusions](../data/EXCLUSIONS.md) lists omitted paths, sizes and purposes. The full project retains runtime assets. Phase 8 ends here. Phase 9 requires approval.
