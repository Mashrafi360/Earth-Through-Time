# Phase 6 · Visual archive and visual redesign
Scope from parts 1–3. Keep the working map and fifteen subjects. Visual first, text second. No lessons, comparisons or Journey Mode. 
1. Audit 30 profiles and evidence. Seek 200–300 curated objects across regions and subjects if rights permit. Track creator, creation and subject dates, context, associations, attribution, accessible descriptions, dimensions and sources. Optimize local variants, retain pins and fallback paths.
2. Build searchable, filterable archive, full-screen detail, contextual recommendations, linked profile galleries and event timelines. Refresh map, city, event panels, World and series. Preserve deep content, history, map position and navigation. Vary accents by era.
3. Improve map fit, choropleths, legends, clustering, sheets and charts. Check lazy delivery, keyboard, accessibility, mobile, production tests and performance against Phase 5. Update docs, report gaps, package small samples, source, manifests, evidence and separate captures. Stop before Phase 7.
Initial checkpoint • Existing uncommitted project and Phase 5 output intact, prior report copied to PHASE5_REPORT.md.

## Collection checkpoint
Selected 259 unique source images. Cleveland CC0 catalog and per-file Wikimedia Commons credits recorded in research/visuals.json. All profiles represented. Generated responsive local variants. Initial viewer and archive, profile gallery, historical event images, World and map integrations connected. Next verify images, layout, regression tests, cold loads and attribution.

## Integration checkpoint
The archive connects subject strips, 30 profile galleries, six event years, contextual city imagery and four geocoded port cities. First QA found a cluster hit near an edge. Enlarged group targets with nearest-center resolution. The formerly failing regression passed alone. Metadata is now delivered as a gzip pack. Verify the final suite and cross-browser runs in evidence, then regenerate captures and packages. Resolve any exceptions before release.

## Final checkpoint · 12 December 2026
The final Chromium run passed all 58 tests. All 30 lead images opened with credit links. The release audit reconciled 259 source records, 595 WebPs and both index formats. The cached-source rebuild matched. The fresh install and build succeeded. Screenshots cover five viewport sizes with 30 captures. WebKit desktop and phone smoke checks completed, Firefox crashed opening a page. Measurements are in PERFORMANCE.md and raw records in evidence. See REVIEW_REPORT.md for coverage and limitations. scripts/review.py packages the review, screenshot and full copies, with exclusions reported separately. The Phase 6 implementation is ready for review. No Phase 7 work is authorized.
