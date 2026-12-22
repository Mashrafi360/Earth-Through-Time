# Phase 2 specification and milestone log

Phase 1 approved. Preserve original project requirements, branding, parchment, compass, typography, natural relief, compact map-first layout and restrained motion. Stop before Phase 3.

1. Review project and measure baseline. Research available licensed political polygons. Record original links, versions, methodology, uncertainty, disputes, rights, dates and scope for each candidate. Aim for 8–12 diverse defensible snapshots from 10,000 BCE to today, prioritizing evidence. Evaluate projection-safe vector architecture before importing.
2. Reproducible ingestion and coverage audit for signed dates, source and license, geometry validity including holes, multipolygons and dateline, stable identifiers, duplicates, relationships and scope. Keep historical geometry distinct from modern backdrop and cultural influence. Use partial and unknown coverage explicitly.
3. Render on demand with caching, accessible legend, clear source and loading, missing and failure states. Select actual territories by map or keyboard index. Show type, date, scope, limitations, source and uncertainty. No invented descriptions or substitutions. Clear stale selections explicitly.
4. Implement adaptive historical ruler, era and direct year controls, clickable available marks and gaps, previous and next, deterministic exact or nearest disclosure and BCE/CE validation. Validate navigation and geometry first.
5. Then add interruptible, speed-controlled discrete playback and type/date-aware search for supported names, aliases, years and places. Preserve saved places, guide, geographic controls, layers, focus, keyboard, mobile and panel interactions.
6. Refine mobile fit and immersive zoom, touch, typography, texture and progressive loading. Measure performance. Run build, types, lint, data validation, coverage, regression and new browser tests including accessibility, reduced motion and failure paths. Compare screenshots with approved originals at 1440×900, 1280×720, 820×1024 and 390×844. Update project documents, report evidence, limitations and next steps.

Reviewed Phase 1 documents, code, assets, tests and master requirements. Initial baseline retained in screenshots and the Phase 1 archive.

## Decision gate • research and architecture

ETH Zurich CShapes 2.0 GW (1886–2019) selected. Checked site, documentation, ZIP, CSV, global and Europe GeoJSON and R archive. Use the R archive's richer GW TopoJSON, including status, owner, fid and b_def absent from the standalone global GeoJSON. Respect CC BY-NC-SA 4.0 for adapted data. Reviewed historical-basemaps and CShapes-Europe but excluded both pending stronger period-specific provenance and labels. Full review in DATA_ARCHITECTURE.md.

MapLibre GL JS is well suited to tiled vector data and collision-aware symbols but its usual Mercator workflow would require reprojection, raster tiling and polar handling. The existing DOM by itself would scale poorly to many paths. Keep the linear camera and relief. Add viewport-sized Canvas 2D with cached Path2D per feature, extent culling, wrap copies, screen-space labels and even-odd picking. Each view owns its projection, so later comparative maps, point, line and polygon layers can share the camera math. Reconsider tiling, spatial indexing, workers or WebGL when profiling dense city or network layers. Offline Shapely validation, versioned compressed data, browser-native decompression. Baseline production resource bytes 4,953,531 desktop, 4,842,357 mobile.

Import succeeded. 12 packs, 1,960 territory observations, 0 structural audit issues. No selected source geometries required repair. Original checksums pinned. Added date resolution, progressive loading and timeline foundation.

Navigation gate passed. Production browser selected Austria-Hungary by coordinates in 1914, advanced to 1925, confirmed changed entities and selection reset, returned to 1914. Civil year and gap tests passed. Fixed automatic HTTP decompression by using .bin for gzip bytes.

Playback and search implemented after the navigation gate. All 12 maps rendered in Chromium. Added epoch-specific display names, source and status labels, keyboard index and on-map picking. Mobile overview now shows the full width, offers zoom to fill and gives selected units their own viewport above the sheet. Reduced default relief transfer from 4,581,524 bytes to 458,578 bytes plus the existing overview. Added production screenshot and measurement scripts. Runtime licensing notice in public/history/NOTICE.txt.

Final verification: build, typecheck, lint, structural coverage and search checks passed. Reimported from the source archive and reproduced all checksums. Fixed pinch gestures starting on geographic labels. The complete production Chromium suite passed 23 tests, including the new two-pointer case. Original phase screenshots retained. See ROADMAP.md for baseline metrics and limitations. Phase 3 awaits approval.
