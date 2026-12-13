# Phase 7 · Comparison and transformation
Use existing projection, political and thematic packs, city series, identity model, 15 categories, 49 indicators and visual viewer. Keep the mounted atlas context. Support shareable, responsive linked or independent maps and dates, people and place comparisons, metric compatibility and gaps, photographic pairs with provenance, city observations, empire chronologies and curated changes. No inferred geometry or continuity. Keep details expandable.
1. Verify inputs and rights. Build shared URL and data handling. Connect entry points.
2. Implement twin maps, linked camera, layers, date comparison and swipe. Compose society, indicator, photographic, settlement and empire views.
3. Address prior usability and load issues. Audit associations, run targeted and full tests, benchmark against Phase 6, inspect desktop, tablet and mobile, record findings and package. Stop before Phase 8.

## Working checkpoint
All six views connected. Added 16 pinned views across six NASA sequences and two bridge pairs. Prior-review work includes the compact political canvas, smaller label exclusion zones, a phone overflow fix, profile art fetched alongside the text and collapsible political detail. First screenshot pass identified a narrow empire layout overflow. Verify revised capture set, numeric safeguards and complete regression suite. Fifteen empires, five with multiple political editions. Earlier map gaps remain explicit.

## Verification checkpoint
Nine photo pairs now include New York’s Grand Central Terminal. Its two photographs are from different viewpoints, both credited separately. Rebuilt all 18 WebPs from pinned inputs and verified output hashes. First regression run found an ambiguous link selector after adding Compare next to Read profile. Targeted the named link and added a phone decode and attribution check for every pair. Use the final test log in evidence/tests.txt, then record performance, run scripts/review.py and verify the three archives. All 29 captures reported zero horizontal overflow.

## Handoff
The final full Chromium run passed 69 tests. The final text-only Places cleanup removed empty attribution separators and corrected single-date wording. All 11 comparison tests, build, typecheck and lint passed again. The refreshed Places captures bring the distributed set to 31 images. WebKit completed both smoke viewports. Firefox failed at browser page creation. See REVIEW_REPORT.md, PERFORMANCE.md and the Phase 9 and 10 work in ROADMAP.md. To regenerate use the full project, scripts/check.sh, the evidence commands in PERFORMANCE.md, scripts/capture7.mjs and scripts/review.py. No work on Phase 8.
