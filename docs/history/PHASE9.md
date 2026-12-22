# Phase 9 · expanded historical coverage

Preserve the Phase 8 reader, shared map and visual-first design. Integrate earlier geography only with dates and rights, expand cities and profiles, long-run indicators, networks, pictures, comparisons and discovery. Verify rights, mobile presentation, accessibility, timing, data and production regressions. Record gaps and package review and screenshots separately. Stop before Phase 10.

Checkpoint 1. Found AWMC dated political shading and Roman infrastructure under ODbL. Persian and Alexander files lack explicit years. Keep those out. Found OWID series and provider metadata for HYDE and Maddison. Preserve geography and units.

Checkpoint 2. Ingested three Roman reconstructions, ancient roads and aqueducts, eight period market anchors, 34 Pleiades examples, 160 modern references and two long series. Eight new societies are indexed in profiles and studies. Gallery and discoveries reached 542 and 84 records respectively. Added seven satellite comparisons. Restored mobile thumbnail progression and checked initial screenshots. Structural validation passed. Initial test failures identified a crowded 1200 view and an outdated expectation of no Roman map. Fit the four period examples and use the Mongols for the unmapped regression case. Roman coverage now has its own playback test.

Checkpoint 3. Pending full regression, touch, timings, cross-engine checks, final report and packaging. The original reviews remain dated baselines.

Checkpoint 4. The first full Chromium rerun passed 81/81 after switching the no-outline case to the Mongol Empire, updating the pair count and checking the CE error label. Following that run, linked Roman-period place timelines to comparison, clarified 2011 price units and cited ESO for the 2017 observing campaign. Added another route regression and stricter line and market validation. A final full run is required for this revision. The WebKit smoke sweep passed after switching from localhost to literal IPv4. Firefox crashed creating a page.

## Reproduction and verification

Use a working copy of the complete project. Never apply these incremental scripts to an empty dataset. Preserve prior releases and do not run imports when upstream bytes change. Use Node 24 with the lockfile, Python with Shapely 2.2.0 and pyshp 3.1.14 and a recent curl. Run from the project root. Use a new directory for raw source files.

```sh
python3 scripts/fetch9.py /tmp/atlas9
python3 scripts/expand9.py /tmp/atlas9
python3 scripts/library9.py /tmp/atlas9
python3 scripts/trade9.py /tmp/atlas9
node scripts/library-audit.mjs --write
node scripts/studies.mjs --write
npm run coverage
```

The fetcher checks 44 pins including 34 separately credited Pleiades records. URLs can move or serve updated editions. The test used retained raw inputs. A changed edition requires a fresh source and scope review. These raw inputs are outside the distributed app. Profile paragraphs, reviewed scene associations, pair metadata, journey sequences and place narratives are editorial inputs. They do not require scraping. See research/phase9-profiles.txt, src/compare/scenes.json, research/pairs.json, src/discover/stops.json and src/discover/routes.ts. Use scripts/visuals.mjs with an image cache directory and optionally --incremental to reuse pinned variants. Use scripts/pairs.mjs with a source directory for satellite pairs. Retain the listed creators, dates and rights. Do not assume the upstream server still serves a given image size.

## Boundaries and movement

The approximate overlays come from three explicitly dated AWMC files in research/phase9.json. Repair invalid geometries, dissolve component areas, preserve topology when simplifying at 0.015 degrees, quantize to five decimal places, then check validity, the Rome point and less than 0.5% planar area change. This is a simplification check, not a claim of territorial precision. Gzip JSON is indexed by content hash. The Republic at 60 BCE stays distinct. The Empire has two exact viewing dates, 117 CE and 200 CE. Between those dates no political map is offered. Neither undated files nor modern borders fill the gaps.

Use only credited road entries with Roman or Roman/Late tags R or RL, and aqueduct records marked Roman 1. Break into components, drop invalid or very short lines under 0.015 degrees, simplify at 0.005 degrees and round to five decimals. Keep midpoints for discovery and source object IDs in details. Both political dates display the same period network. Lines count parts rather than distinct roads. No annual route operation is inferred.

Pleiades requires settlement type, a confident Roman-period location attestation and rights metadata. A representative point and gazetteer name do not prove a particular street address or an exact year. The trade layer is separately curated at three example dates within period descriptions. The modern anchors have no political meaning. These samples do not represent every urban center or a reconstructed route.

## Follow-up

See ROADMAP.md for remaining rights, research, balance, accessibility and engineering issues. Keep Phase 10 outside this scope.

Final regression checkpoint. All 82 production Chromium cases passed after the last application corrections, as did the 84-stop touch and 37-sequence sweep. WebKit passed the IPv4 smoke run. Firefox could not create a page. Compare the distinct event inventory with the profile milestone counts in evidence/phase9-baseline.txt. Use scripts/network9.mjs for additional layer overview and selection captures, then scripts/review.py. Review numerical and geographic gaps before any next phase. Phase 10 has not begun.

Timing checkpoint. Rebuilt the previous archive separately and compared the same browsers, ports, search terms and routes with matching lockfiles. Measured results are in REVIEW_REPORT.md and evidence. The source tree and large runtime artifacts remain intact.
