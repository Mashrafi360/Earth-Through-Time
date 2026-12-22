# Earth Through Time · Phase 7 review

12 December 2026 · Comparison and transformation

Open **Compare** from the navigation. Drag the divider across Europe in 1914 and 1925. Then choose **Explore a change** to trace the Aral Sea shoreline, examine the growth of Shanghai or compare the Mali and Khmer empires. [Setup](../../README.md) · [Evidence and controls](../data/COMPARISON.md) · [Previous review](PHASE6_REPORT.md) · [Open issues](../../ROADMAP.md)

## Implemented scope

| View | Evidence and interaction | Coverage limits |
|---|---|---|
| Maps | Two dates, linked or independent focus, drag, pinch, keyboard controls, swap, territory lists and a shared swipe. Political, relief and six thematic choices. | 12 wider January snapshots, six European samples and a modern edition. Relief is modern. A date field can differ from the map stamp. |
| Societies | Search 30 illustrated profiles including aliases. Compare government, extent, places, milestones and linked accounts across 15 subjects. Follow profile and mapped-date links. | Some subjects have no linked account. Only 11 modern profiles have a statistical crosswalk. |
| Indicators | 49 metrics across 217 nonaggregate reporting areas. Dated figures, scaled bars and circles, shared-axis trends, absolute and relative differences where appropriate, accessible annual values and source definitions. | No imputation. Comparable arithmetic requires the same year or the same area and passes additional checks for monetary values, indices and surveys. |
| Then & now | Six satellite pairs support a movable divider. Three ground photography pairs use side by side, stacked on phones. Sources and terms appear at each image. | Nine dated pairs. The later image need not depict the present day. |
| Places | A date rail links names, approximate points, political context, wider events, national indicators, images and profiles where available. | 355 observations for 79 places. Forty have more than one observation. No continuous city-level GDP or population series. |
| Empires | 15 timelines with political developments, cited events, linked entities and visual material. Playback on five series. | Ottoman, Russian, German and Austro-Hungarian editions cover 1886, 1900 and 1914. Qing has 1886 and 1900. Ten lack a verified polygon sequence. |

Ten curated comparisons link evidence across these views. The presets span ancient societies, medieval trade and political power, late imperial changes, urban growth, population, environmental change and technological adoption. They are starting selections with short prompts. Dates, selected subjects and comparison camera positions travel in the URL. Browser history preserves earlier comparisons. The mounted atlas retains its exploration context for the current visit. Shortcuts appear in profiles, territory and feature panels, indicator pages and relevant archive records.

## Geographic and statistical interpretation

Use the dated European record at 1816, 1835, 1850, 1863, 1875 or 1885. Wider partial coverage begins on 1 January 1886 and continues at 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Unlisted dates within this wider span select the nearest January, earlier on ties. Other numeric dates have no political fallback. Modern is Natural Earth 5.1.1, May 2022. Sparse early settlements can appear on modern relief. No inferred territorial expansion or ownership.

Population, urban share, life expectancy, real GDP per person, Internet use and population density use modern geographic references in paired maps. Density can include reconstructed historical averages. Reporting boundaries and definitions vary. Read a share difference in percentage points. The relative difference uses the first value as base. Missing observations break the line. Exact input values remain in the table. See [arithmetic restrictions and historical caveats](../data/COMPARISON.md) and the [indicator manifest](../../research/indicators.json).

## Source and license review

- [18 new WebP images](../../research/pairs.json) total 2,360,300 bytes. The 259-work archive remains separate. Twelve NASA Earth Observatory Landsat and Terra MODIS views show Shanghai, the Aral Sea, the Padma River, Rondônia, Orlando and Lake Powell. Credit NASA under the [media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). Seasons and sensors differ. A swipe is for visual inspection only.
- Six Commons photographs show London’s Tower Bridge (1892 and 2014), Sydney Harbour Bridge (1933 and 2025) and New York’s Grand Central Terminal (1985 and 2025). Retain the public domain records, Fuzzypiggy’s CC BY-SA 3.0, Servite et contribuere’s CC0, the MTA Archive’s CC BY 2.0 and Mholanzi’s CC BY-SA 4.0 credits and applicable terms. [Adaptation notice](../../public/pairs/NOTICE.txt) · [Individual credits and acquisition workflow](../data/COMPARISON.md)
- Existing rights still govern distribution. [CShapes](https://icr.ethz.ch/data/cshapes/) adaptations require CC BY-NC-SA 4.0. Density includes noncommercial share-alike material. Natural Earth is public domain. World Bank and OWID series retain provider notices. Read [SOURCES.md](../../SOURCES.md) and the seven notices under public before reuse. These materials have no blanket commercial clearance.

## Prior issues and implementation

The new comparison bundle loads on demand. Shared keyed reads avoid duplicate simultaneous loads. Stale results cannot replace a new selection. Compact views use the existing projection and Canvas renderer, skipping the main map’s side buffer. Small maps reserve label space around their own controls. Profiles load image metadata alongside the record and keep the longer background sections expandable. Narrow devices use a wrapped navigation row and stacked evidence. The phone empire layout now fits its container. The linked maps round viewport measurements consistently. A previous regression check assumed the event panel had only one link. It now verifies the named profile link alongside Compare.

## Actual verification

- [Production build](evidence/build.txt), [TypeScript](evidence/typecheck.txt), [lint](evidence/lint.txt) and [data audits](evidence/coverage.txt) passed. The audit checks image hashes, dates, metadata, paired dimensions, linked records, empire years, preset IDs and selected observations. See the [generated inventory](../../research/comparison-coverage.json). Structural validation cannot establish the truth of every historical interpretation.
- [Final Chromium suite](evidence/tests.txt) passed all 69 tests, including 11 Phase 7 checks. The initial run passed 67 of 68 before the link assertion correction and additional nine-pair phone test. Tests include stale dates, one fetch for identical editions, missing observations, unavailable imagery, restored territory selections, imperial playback, existing functionality and automated accessibility scans. Comparison scans covered all six default views at 820 and Maps at 360 and 1440.
- [Touch emulation](evidence/phase7-gestures.txt) passed linked pan, pinch zoom, dragging both dividers and restoring the image split on reload with reduced motion. [29 initial views](evidence/phase7-captures.txt) and [five refreshed Places captures](evidence/phase7-places.txt) totaling 31 distinct Chromium screenshots cover desktop, tablet and phone. Measured horizontal overflow was zero. Representative views were inspected. These are emulated viewports. Physical devices and human assistive technology reviews remain outstanding.

After the full run, a Places copy edit fixed singular date counts and stray separators on records with absent fields. Build, TypeScript, lint and the [11 comparison checks](evidence/phase7-final-compare.txt) passed again.

## Performance and other browsers

The [measurement log and reproduction steps](PERFORMANCE.md) include six matched atlas runs, twelve focused cold map checks and two browser smoke runs at two widths. Chromium’s median initial resource size increased by 674 bytes at both widths. No comparison bundle or paired image loaded on the starting map. Median first paint went from 264 to 316 ms desktop and 280 to 292 ms phone. Phone first profile art went from 601 to 533 ms. The desktop political control took 603 ms in Phase 6 and 982 ms in Phase 7 in the locator benchmark. A separate in-page check measured 304 and 290 ms respectively through two animation frames. The timings vary enough that a consistent change in renderer speed is unproven.

[Chromium](evidence/phase7-chromium.txt) opened the two dated maps in 1558 ms desktop and 1180 ms phone. Synchronized pan took 150 and 130 ms, zoom 261 and 83 ms, decoding the Shanghai pair after opening the tab 134 and 115 ms, and stepping the slider 79 and 67 ms. Two playback advances took 4764 and 4782 ms including the intended 4600 ms dwell time. [WebKit 27.2](evidence/phase7-webkit.txt) completed the same checks in both viewports. [Firefox 162](evidence/phase7-firefox.txt) crashed at page creation before app execution. These timings are local observations, with no device-level performance guarantee.

## Distribution and open work

The [README](../../README.md) covers local launch. The review archive contains source, configuration, lockfile, scripts, manifests, inventories, tests, logs, a complete Shanghai pair, eight archive thumbnails and representative geographic and indicator samples. Use the full project ZIP for a working local build. The screenshot ZIP includes attribution. [EXCLUSIONS.md](../data/EXCLUSIONS.md) lists omitted files, sizes and purposes.

The [roadmap](../../ROADMAP.md) assigns regional evidence and photo gaps to Phase 9, and continued accessibility, performance, browser and rights checks to Phase 10. The political model still omits many periods and effective-control changes. Map playback skips unsupported years. Sources do not support site-level economic histories for the whole collection. No Phase 8 implementation.
