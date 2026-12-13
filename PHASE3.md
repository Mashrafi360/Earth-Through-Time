# Phase 3 specification and work log

Phase 2 approved for extension. Preserve the three-part master specification, Phase 2 historical safeguards and Living Historical Atlas. Stop before Phase 4.

1. Verify the project and evaluate sources, versions, methods, rights, chronology and uncertainties before integrating. Preserve CShapes attribution and separate physical, modern, regional and historical layers. Keep a central registry and reproducible import paths.
2. Give political, cultural, regional, archaeological and settlement identities independent IDs. Keep dated names, multilingual aliases, existence and precision, source crosswalks, capitals, government, cities, relationships, events, provenance, verification, imagery and coverage separate. Avoid inferring succession from geography. Target 30–50 sourced, substantive profiles across regions and periods. No filler.
3. Add dated city observations (target 50–100), historical names, capitals, decluttered markers and contextual links. Verify modern political geography, countries, dates, dependencies and disputed areas. Research ancient to preindustrial GIS. Target 5–10 additional pre-1886 dates only with clear scope and licensing. Keep unsupported periods explicit.
4. Build compact map panels, shareable editorial profiles, timelines, source links, licensed imagery, relationship navigation, searchable directory and aliases. Preserve map state, history navigation, saved places and playback. Improve immersive framing, fit, multi-state touch and keyboard sheets, timeline clipping and label/border scaling.
5. Extend coverage and structural checks across all 15 categories, entities, relationships, cities, media and sources. Separately review historical claims. Keep payloads lazy. Measure against Phase 2, test regressions and failure paths and inspect desktop, tablet and mobile layouts at the five requested sizes. Record actual results and remaining gaps.
6. Update project docs, inventory, source and licensing records. Provide report, screenshots separately and earth-through-time-phase-3-review.zip below 5 MB where feasible with source, tests, samples and exclusion sizes. No Phase 4.

Initial review: original specifications, seven repository documents and REVIEW_REPORT.md from the Phase 2 archive, implementation, assets and tests reviewed. Baseline coverage audit passed. Existing Canvas, TypeScript, Vite and Playwright remain. Python GIS helpers available offline for imports.

## Milestone • records and integration

Compiled 30 profiles, dated city records and 11 links. Added six regional CShapes-Europe packs, one versioned Natural Earth layer, point evidence and five Met images. Profile routing preserves the mounted atlas. First Chromium run exposed a desktop Home offset. Visual checks caught a compass overlap and a grip pointer event interfering with expansion. Corrected before repeating QA. Remaining gates are structural and source audits, expanded browser tests, measurements and packaging.

## Recovery checkpoint • 12 December

All three user specification parts remain available. Re-read permanent documentation, both phase logs, the Phase 2 archive report and the source registry. This workspace has an initialized repository without commits. The application and research files are untracked, intact and backed by local build and test artifacts. No partial import identified. The full data audit, TypeScript, lint and build succeeded before interruption. The latest browser run passed 32 of 33. The last added test expanded the mobile sheet with touch but its immediate tap failed to advance 1914 to 1925. Reproduce with pointer logging. Keep the genuine touch test. Earlier screenshots predate the latest fixes.

Implemented • profiles, relationships, modern, global and regional maps, city data, search, reader, sheet, gesture and timeline logic. Partial by evidence • pre-1816 mapping limited to settlements, incomplete historical and geographic crosswalk, 5 illustrated profiles. Remaining • investigate touch failure, inspect recovered code for gaps, rerun full checks and measure, capture and compare final views, document actual coverage and licensing, package and verify both archives. No Phase 4.

## Touch and coverage checkpoint

A trace reproduced a dropped click following a handle swipe. The handle now owns one-finger touch movement. The timeline remains a native button with keyboard activation. Three consecutive runs of the previously failing test passed. Added explicit settlement-only search and timeline navigation, shared identity and date contracts, city inventory, and separate basic-record counts. Next gate is the full suite including early views, rejected identity periods and failed modern requests, then final performance and screenshots.

## Handoff • 12 December 2026 UTC

All original Phase 3 specification parts were available. Recovery continued the existing project. Confirmed that the new failure test needed a click on the self-closing layers menu. A subsequent 35/36 run sent the search shortcut before React mounted. Synchronized the three shortcut tests with the visible search control without removing keyboard assertions. The full clean rerun passed 36/36. Build, typecheck, lint, coverage and isolated regeneration (48 matching files) passed. Collected 27 screenshots, reviewed representative views against earlier captures and measured Chromium and WebKit on production output. Firefox failed at page creation. See PERFORMANCE.md and evidence/.

Core functionality delivered. Coverage is selective and the pre-1816 evidence is limited to settlements. See REVIEW_REPORT.md for remaining editorial, licensing and QA tasks. Recreate distributions from this full tree with `python scripts/review.py` after checking logs and screenshots. This writes EXCLUSIONS.md, then tests the ZIPs in the parent folder. No further development authorized until review.
