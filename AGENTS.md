# Earth Through Time • permanent instructions

The three-part master specification is consolidated in this file, PROJECT_VISION.md, ROADMAP.md, DESIGN_SYSTEM.md and DATA_ARCHITECTURE.md. Read them together before changing the product. Later explicit user instructions take precedence. Preserve compatible work. Disregard unrelated preferences and obsolete plans. Phase 1 was approved. Phase 2 requirements and decisions are in PHASE2.md. Phase 2 was approved for continuation. Read PHASE3.md, LIBRARY.md and SOURCES.md alongside the core documentation. Read PHASE4.md, STATISTICS.md, PHASE4_REPORT.md, PHASE5.md, LAYERS.md and the current REVIEW_REPORT.md. Phase 5 covers the eleven map families. Read PHASE5_REPORT.md, PHASE6.md and VISUAL_ARCHIVE.md. Phase 6 covers the searchable visual archive and linked art. Read PHASE6_REPORT.md, PHASE7.md and COMPARISON.md. Phase 7 supports comparison. Read PHASE7_REPORT.md, PHASE8.md and DISCOVERY.md. Preserve the session shuffle, accessible manual stops, separate artwork dates and evidence labels. Validate all stop links with scripts/audit8.mjs and scripts/verify8.mjs. Read PHASE8_REPORT.md and PHASE9.md before editing the new inputs. Preserve the exact-date AWMC layer and period-only road and settlement semantics. Run the expansion tests and validate reviewed scene links alongside the existing audits. For the Phase 10 scope read PHASE9_REPORT.md, PHASE10.md, COVERAGE10.md and FINAL_REPORT.md. Distinguish Cliopatria estimates from cultural areas, groups, settlement evidence, modern terrain and separately licensed CShapes. Run the final selection tests after any change to map indexing. Preserve prior reports and credits. Stop at Phase 10. Keep original statistical strings, measurement geography, provenance and version. No implied interpolation, back-casting onto empires or automatic aggregation. Recheck series licenses, missingness, signed dates, keyboard access, charts and archive integrity.

## Historical identity

- Keep stable editorial IDs independent of shape and publisher keys. Require reviewed, dated evidence for names, political associations, city observations, relationships and maps. Preserve original labels and rights downstream. A map unit alone does not qualify as a profile.
- Test both directions of reader history, keyboard and touch sheet behavior, failed requests, dated city visibility and unsupported periods. Regenerate and inspect the evidence inventory after data changes. Treat schema checks and historical review as separate gates. Keep ETH derivatives noncommercial and share alike. See SOURCES.md before sharing.

## Product contract

- Build an original, map-first living historical atlas. Keep geography accurate, navigation efficient, stories connected and content concise. No marketing gate, textbook walls, strategy game presentation, generic dashboard, decorative controls or empty profile sections.
- Preserve the full fifteen-category research scope for every applicable entity and period. Expand details progressively. A filled template never establishes completeness. Track evidence, gaps and research status separately. Cover all regions fairly and explain local periodization, diversity within societies and consequences beyond political elites.
- Never fabricate facts, statistics, sources, images, or boundaries. Require cited, license-reviewed data with dates, scope, methods, confidence and limitations. Label estimates, artistic interpretations, AI illustrations, disputes, unavailable evidence and reconstructions explicitly. Keep modern geographic references clearly identified. Never substitute modern states for historical ones or interpolate political geometry. Reveal actual snapshot dates and gaps. Compare only compatible measurements.
- Follow the approved natural editorial design. Preserve readable contrast, keyboard use, focus, text alternatives, touch targets, motion preferences and map alternatives. Keep Atlas Mode primary. Journey Mode is optional and user-paced.
- Only expose working actions. Handle loading, missing resources, storage failure, no results and reduced motion. Keep future work out of live navigation. No autoplay audio.

## Development practices for all future phases

- Inspect the files relevant to the task and confirm the current implementation before editing.
- Reuse existing components, datasets and architecture where they fit the requirements.
- Prefer focused, incremental changes and avoid unnecessary rewrites.
- Process large datasets programmatically with reproducible scripts.
- Keep concise progress checkpoints covering completed work, open issues and the next step.
- Run targeted tests during development and comprehensive verification before declaring the work complete.
- Keep communication clear, concise and actionable.
- Maintain high standards for visual quality, functionality, historical and geographic accuracy, performance and accessibility.

## Engineering and review

Use typed domain records and adapters. Separate source, geography, projection, camera, timeline, search, coverage and UI logic. Use stable IDs for historical data. Keep large geometry, imagery and datasets out of initial JS. Optimize and cache by version. Avoid unnecessary libraries, services, accounts and secrets. Document departures from the preferred stack. Retain media credits and distribution licenses.

For each change, update relevant docs and roadmap. Follow README verification including build, typecheck, lint, coverage and Chromium tests. Test negative paths, keyboard, touch, contrast and reduced motion. Inspect desktop, tablet and phone captures. Audit data dates, projections, uncertainties, units, attribution and regional balance before release. Report actual results, limitations, sources used, launch instructions, screenshots and the next recommended phase. Never claim unexecuted checks.

Keep CShapes attribution visible. The historical data and its adaptations are CC BY-NC-SA 4.0. Do not deploy for commercial use without separate rights. Preserve exact requested versus displayed dates and the modern background disclosure. Never carry a political selection to a different polity by name or geographic proximity. Validate imports with scripts/import_history.py and npm run coverage. Test against all snapshot files on production builds, including retries and absent coverage.

## Visual First, Text Second
Keep exploration inviting. Show the geographic pattern, actual date, units and scope first. Keep the evidence and all previous details accessible. Never infer routes from trade, local distributions from national totals or historical borders from modern reporting units. Test all metric options, unavailable years, rapid switching, clusters, keyboard alternatives, phone panels and selector geometry. Preserve the separate licenses in public/layers/NOTICE.txt.

## Visual claims
Review each asset's source page, license edition, creator and contextual fit before acquisition. Preserve rights per file, including source links, author, modifications and same-license conditions. Keep the depicted subject, object's creation and photography dates separate. A later view can illustrate a place or interpretation, never its earlier physical state. Check captions against the image. Run the visual audit, viewer keyboard and failed-request tests, and verify map startup remains independent of image packs. Keep the Phase 5 reference report intact.

## Comparison safety
Use the existing projection and explicit source dates. Treat an aligned pair as a reviewed geographic claim and retain the original frame. Keep unrelated viewpoints separate. Never interpret a missing series as zero. Validate shared URLs, rapid updates, independent cameras, image fallback, chronology, keyboard use and mobile layout on release.
