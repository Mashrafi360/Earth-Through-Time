# Comparing evidence across time

## Since December 2026

Counts below describe earlier editions. The atlas was made smaller on purpose. See [FOCUS.md](FOCUS.md) for the rule, today's counts and the full list of cuts.

## Phase 10 · current scope

There are 25 photographic pairs. Twenty support the shared-frame slider. The other five retain independent views. Three within-year changes use calendar dates, including the 2002 Larsen B sequence. Same-year observations are not annual averages. Preserve the Paris construction view beside the modern photograph, with their separate credits. See research/pairs.json, scripts/pairs.mjs and public/pairs/NOTICE.txt.

Early map comparisons and empire steps reuse the dated surveys. Site history supports the added observations, including Nan Madol. CLI or shared links cannot establish a political crosswalk. A year with a wider survey may still lack a particular profile. Tests in tests/final.spec.ts cover out-of-range divider values, calendar dates, missing years, deep links, and back navigation.

## Earlier implementation record

## Starting points

Use Compare, then Explore a change. The ten links in [model.ts](../../src/compare/model.ts) open working selections with short observation prompts. Try the Adriatic before and after the First World War, changes along Shanghai’s Huangpu, successive records of Istanbul, Internet use in India, Mali and the Khmer Empire, late Ottoman geography, the Aral Sea, population in South Asia, Egypt and the Classic Maya, and urban shares in Ghana and Mexico. Each stays editable. A prompt disappears when the underlying comparison changes.

## Navigation and storage

The hash route opens a lazy React workspace over the retained atlas. A fresh shared link reconstructs the comparison, while the underlying map and saved places remain local to the browser. Return to map closes the workspace. Browser history revisits previous selections, including other comparison tabs. Reset restores the active tab defaults. Share uses the clipboard where available, with the address bar as fallback.

- `#/compare?tab=maps&x=1914&y=1925&c=21,44,5` compares political snapshots. Signed civil years use negative numbers for BCE, no zero. The internal Modern sentinel is 10001. Dates are validated against the app range. c and d are longitude, latitude and zoom. Camera changes replace the current entry, as do playback and divider adjustments. link=off separates the cameras. view=swipe uses a shared camera. split gives a percentage. left and right identify source units within their editions. A date change clears the affected unit. A layer change clears both.
- `#/compare?tab=societies&a=mali&b=khmer&topic=1` uses stable profile IDs and a one-based topic. One linked account per topic is excerpted where present. The profile holds the detailed record and credits. Links to indicator comparisons require two supported modern reporting areas.
- `#/compare?tab=stats&m=IT.NET.USER.ZS&a=IND&b=IND&x=2000&y=2019` uses reporting codes from the statistical registry. An absent value is distinct from zero.
- `#/compare?tab=photos&pair=shanghai`, `#/compare?tab=places&place=istanbul&x=1914` and `#/compare?tab=empires&a=ottoman&x=1900` use individual series IDs and available steps. Empty or unknown selections can revert to a visible default. Inspect the heading and date before citing a view.

## Geographic evidence

Reuse the equirectangular relief, projection, hit testing and Canvas political renderer. The compact canvas avoids the main viewport’s extra pan buffer and reserves space around its own controls. Changing one linked camera updates both. With independent cameras each can follow a different location. The comparison uses one shared layer choice. Use side by side for detailed keys, source links and keyboard territory selection. Swipe is for visual inspection. Arrow keys pan focused maps. Plus and minus zoom. Tap or use the list to select a unit. The list also exposes overlapping records.

Regional political coverage is European only for 1816, 1835, 1850, 1863, 1875 and 1885. The wider CShapes series samples 1 January of 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Within that interval the nearest sample wins with earlier dates breaking ties. Outside it only exact regional dates or an explicit Modern selection draw borders. A 1945 map predates many changes that year. Modern is Natural Earth 5.1.1 from May 2022. Relief is modern throughout. Source units can separate dependencies or omit disputed control. The outlines describe a particular source interpretation. No interpolation or new political geometry.

Thematic maps reuse fixed cuts from [Layers](LAYERS.md). Population, urban share, life expectancy, constant-price GDP per person, Internet use and reconstructed density use modern reporting geography. Explicit years require observations for those years. Modern requests the series endpoint, shown on the map. Density includes historical estimates. Hatching indicates missing observations. Color alone cannot establish local distribution. Source notices remain binding, in particular the noncommercial share-alike terms for [CShapes](../../public/history/NOTICE.txt) and [density](../../public/layers/NOTICE.txt).

The two views use independent keyed reads via [load.ts](src/compare/load.ts). Concurrent consumers share a promise. Shared consumers can finish after navigation, but readers discard stale results and require a key match before display. Rejections clear pending entries so that retries start a new request. Persistent caching remains with the underlying pack readers.

## Identity, scale and gaps

The [audit inventory](../../research/comparison-coverage.json) lists coverage by view. Thirty profile summaries, fifteen subject choices and 217 nonaggregate reporting areas serve separate purposes. Geographic overlap never creates a political identity. A society’s documented extent can be textual. An early culture can have a visual comparison without any polygons.

The 79 settlement IDs have 355 records. Forty have two or more observations. A step changes the name, point, associated polity and available wider events. The focus point is approximate. A political map can be absent even for a documented settlement. A single record cannot establish a trend. Available series links show national context only. The interface cannot supply city-level GDP or a continuous urban population history.

Of fifteen empires, the Ottoman, German, Russian and Austro-Hungarian records link to 1886, 1900 and 1914. Qing links to 1886 and 1900. Playback steps through only those editions with 2.3 seconds between steps, then stops. These are late samples and cannot establish an empire’s total expansion. Other empires retain documented milestones, images and relationship links. Related profiles are evidence-specific associations with no presumption of direct succession.

The indicator view uses one of 49 definitions at a time. It excludes aggregates and screens dates before linked modern profile formation. Difference means second minus first, using unrounded inputs. Require the same area or the same observation year. Suppress calculations for national poverty and Gini, differences between areas for the rebased crop index and comparisons across time for current-dollar indicators. Show share differences in percentage points. Other relative changes require a positive first value and a nonnegative second value. Bars and symbol areas start at zero. Lines break across missing annual observations. The underlying values and provider definition are expandable. Definitions, borders and survey methods can still change. Review [series metadata](../../research/indicators.json) before interpreting differences.

## Then & now image registry

[Individual records](../../research/pairs.json) pin dates, subjects, descriptions, creators, source pages, license links, download URLs, the size of each picture and SHA-256 hashes for inputs and outputs. `npm run coverage` measures the sizes again. Reviewed 12 December 2026. These are separate from the 259-work public archive. The following satellite sequences use two outputs with the same frame from each NASA Earth Observatory World of Change page. Seasonal differences, spectral processing, water levels and sensor changes matter. They support a swipe for visual comparison, without pixel-level registration claims or measurement. Use the original science pages for interpretation.

| Shared frame | Observations |
|---|---|
| Shanghai, China | 1984 and 2019 |
| Aral Sea, Central Asia | 2000 and 2018 |
| Padma River, Bangladesh | 1988 and 2018 |
| Rondônia, Brazil | 2000 and 2012 |
| Orlando, Florida | 1972 and 2014 |
| Lake Powell, United States | 1999 and 2021 |

Credit NASA Earth Observatory and the corresponding mission per record. [NASA’s media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) cover these educational, factual uses. No endorsement. Do not extend permission to NASA insignia, separate third-party images or promotional use.

Ground photographs are juxtaposed because the camera positions differ. Wikimedia Commons hosts the source pages linked from the interface and registry.

- Tower Bridge, London. Construction in 1892, public domain. Tower Bridge at Dawn, 2014, Fuzzypiggy, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Sydney Harbour Bridge. Toll gates in 1933 by Hall and Co., State Library of New South Wales hall_35256, public domain. View of the bridge in 2025 by Servite et contribuere, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- Grand Central Terminal, New York. Main concourse in 1985, Metropolitan Transportation Authority, MTA Archive, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Panorama on 14 June 2025 by Mholanzi, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The modern input uses the 960-pixel Commons rendition. The photographs show public life in two moments. They cannot establish changes in ridership.

Retain credits, links, license versions and adaptation notices when distributing. These WebP reproductions retain the respective work terms. No invented views, geometric morphing or simulated camera alignment.

With the full project and npm dependencies installed run `node scripts/pairs.mjs /tmp/pair-input` to check cached JPEGs or fetch the pinned inputs using curl. Sharp respects orientation, limits width to 1120 without enlargement, and encodes WebP at quality 87. A changed source hash requires review. Run `node scripts/compare-audit.mjs` to check hashes, metadata, associations, dates, paired dimensions, story references and selected series data. Review new image content and rights manually before accepting changed pins. Structural checks alone cannot verify provenance or historical interpretation.

Phase 8 adds illustrated place links, responsive selector layout and navigation to Discover. The mini-map shares the relief pane. Site dates and image dates remain independent. See DISCOVERY.md for geographic scope and PHASE7_REPORT.md for the original comparison review.

## Phase 9 additions

Roman Empire playback uses 117 and 200 CE only. Maintain a distinct Republic snapshot outside the empire sequence. From Rome and Roman-period gazetteer entries, compare estimated political geography centered at the same point without inferring settlement dates. The reviewed scene crosswalk connects 38 archive works to 21 places. Comparison photos now include seven additional Earth Observatory sequences, for 16 pairs including 13 shared frames. Slider alignment is illustrative, unsuitable for measuring change. Source acquisition dates, attribution and reuse conditions remain in research/pairs.json.
