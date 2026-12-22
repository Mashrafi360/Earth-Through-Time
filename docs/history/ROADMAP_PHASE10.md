# Development roadmap

**Phase 10 audit delivered with open release gates.** See FINAL_REPORT.md and COVERAGE10.md. Earlier handoffs below are historical records.

| Phase | Depends on | Exit criteria | Status |
|---|---|---|---|
| 1 · Foundation and visual identity | Source and environment review | Working map-first app, original branding, responsive shell, accessible navigation, modern geographic reference, timeline scope, architecture, durable documentation and executed QA | Implemented |
| 2 · Historical map and timeline | 1 and approved historical GIS | Validated snapshots, political geometry and claims, contextual labels and legends, selectable regions, historical date handling and gap-aware navigation. Test BCE/CE, missing years and boundary changes before enabling playback. | Implemented, partial geographic coverage |
| 3 · Entities and profiles | 2 | Stable identifiers, relationships, historical names and sourced contextual and dedicated profiles for countries, civilizations, empires and cities | Implemented with selective coverage |
| 4 · Comprehensive information | 3 | All 15 categories supported, evidence-backed statistics, global dashboard, context, citations, explicit coverage by region and time | Implemented with evidence gaps |
| 5 · Layers and visualization | 2–4 | Political geography, population, economy, trade, cities, infrastructure, technology, environment, energy, agriculture and events | Eleven families implemented with selective data. See LAYERS.md |
| 6 · Visual Archive | 3–4 and rights review | Searchable, licensed historical visual collections with medium, date, location, authenticity, captions and credits | Implemented, 595 works at the final audit. See VISUAL_ARCHIVE.md |
| 7 · Comparison and transformation | 2–6 | Synchronized comparisons with compatible units, Then vs Now, Follow a Place Through History, rise and fall of empires | Implemented with source gaps. See COMPARISON.md |
| 8 · Discovery and Journey Mode | 3–7 | Random supported destinations, connected history, curated chronological stories, megaprojects and visual journeys | Implemented. See DISCOVERY.md |
| 9 · Expanded coverage | 2–8 | Wider geography and deeper chronology, including ancient societies, more cities and datasets. Publish gap and balance reports. | Partial · Roman reconstructions, settlement and trade points, long series and visual collections. See PHASE9.md |
| 10 · Quality and optimization | All prior phases | Historical and completeness audits, functional regression checks, responsive and mobile polish, accessibility, performance and data validation | Audited · partial release readiness |

## Phase 1 record

Initialized a new Git repository and Vite project. Shipped the local physical map, index, layers, saved places, search, guide, focus mode, fixed ruler, source and failure states, typed contracts and basic coverage audit. No historical snapshots, historical profiles, statistics, comparisons, archive, discovery or journeys are live. Modern physical data combines source dates. “Present” identifies reference mode.

Production build and TypeScript checks succeeded. Oxlint ran cleanly. Chromium passed 11 tests including axe checks at four widths, palette contrast, keyboard and pointer interaction, storage persistence, mobile tapping, motion preference, loading and failed map requests. Reviewed rendered captures at 1440×900, 1280×720, 820×1024 and 390×844. Corrected texture intensity, panel close control position, label clipping and keyboard shortcut startup. Automated checks do not replace manual assistive technology testing, real-device pinch testing, cross-browser review or expert historical assessment.

Phase 1 subsequently approved. Phase 2 follows.

## Phase 2 record

The project now ships 12 CShapes maps dated 1 January of 1886, 1900, 1914, 1925, 1939, 1945, 1960, 1975, 1990, 2000, 2010 and 2019. Partial global coverage. See DATA_ARCHITECTURE.md for provenance, simplification, naming, missing regions, licensing and reimport. Commercial deployment is restricted by CC BY-NC-SA 4.0. PHASE2.md records the implementation sequence.

Delivered dated canvas overlays, accessible territory lists and detail, source transparency and legend, adaptive year and era entry, deterministic missing-year policy, discrete playback with pause and speed selection, search with dates and aliases, progressive relief and on-demand snapshots. The phone layout fits the full map, offers immersive zoom, handles two-pointer gestures over labels and reserves visible space above the selected territory sheet. Preserve modern saved places and existing navigation.

### Verification

Production build, tsc, Oxlint, metadata checks, catalog reproduction, pack checksums and coverage audit passed. Reimport generated identical manifest hashes. 23 Chromium tests passed, including all maps, an enclave, both sides of the antimeridian, playback failure and retry, reduced motion, keyboard, emulated pinch, mobile sheet, four reference-layout axe scans and a historical mobile scan. Review captures under screenshots/phase2/. Real handheld devices, other browser engines and manual screen reader testing remain outstanding.

Measured fresh Chromium pages against local Vite production previews via scripts/measure.mjs. Encoded resource bodies exclude document and protocol headers. Desktop initial bytes fell from 4,953,531 to 844,997 (about 83%). Phone initial bytes fell from 4,842,357 to 733,823 (about 85%). One-run first contentful paint was 300 to 200 ms desktop and 156 to 176 ms phone. Timing is noisy and does not establish universal latency improvement. Snapshot transfer is 342,716–390,528 bytes each on demand. Image-decode estimates for one RGBA surface fall from about 55.6 MiB to 8.9 MiB for standard relief, excluding canvas, other images and browser overhead. No process-memory or real-network benchmark.

## Phase 3 record

**Delivered.** Thirty curated profiles, a linked reader, eleven documented connections, 79 settlements, dated capital markers, unified search and a directory. Added a separately selectable modern political edition and six partial European dates. Restored reliable touch navigation after sheet gestures. The responsive camera has explicit full-world and fill modes. See PHASE3.md and REVIEW_REPORT.md for the handoff.

**Partial.** The 18 political snapshots begin in 1816. Seven earlier settlement observations illustrate three dates without borders. Thirteen subjects have no linked boundary. Only five profiles have licensed images. Gaps remain in regional coverage, names, government periods, capital sequences and contested claims. See research/coverage.json.

**Outstanding.** Seek documented early GIS, verify complex identities with regional specialists, test a manual screen reader and physical devices, investigate Firefox and profile modern geometry under load. Resolve commercial licensing before any monetized distribution. Phase 4 was subsequently authorized.

## Phase 4 record
Delivered the linked World view, explorer, fifteen topics, dated charts, 49 indicators and 30 enriched profiles. See PHASE4.md and PHASE4_REPORT.md. Outstanding editorial tasks include deeper daily life and regional studies, finer uncertainty, replacing restrictive GIS if viable and a source-backed earlier political pilot. No Phase 5 work authorized.

## Phase 5 record
Kept the physical reference and political timeline. Added year-aware thematic exploration, responsive feature inspection, a linked indicator map action and reusable point, line and area packs. See PHASE5.md and the current review report. Outstanding within Phase 5 are vetted trade routes, early political alternatives, historic networks, city-scale populations, fine spatial population and environmental fields, invention and resource locations and wider event coverage. The searchable archive remains gated by approval.

## Phase 6 record
All profiles have linked works. The dated event selection and regional or topical distribution remain selective. Preserve the gaps described in REVIEW_REPORT.md. Prioritize additional rights-cleared interpretive diagrams, early material, South American coverage and accurately matched site photographs in future maintenance. Comparative viewers and Journey Mode require separate authorization.

## Phase 7 · review follow-up
Retained all original modes. Added six comparison views, shared frame and split photography, selectable metrics, curated links, shared request handling and date-safe navigation. Fixed the phone empire overflow, reduced redundant Canvas work and reserved only the control space used by the smaller maps. Collapsed profile background prose and started image metadata loading alongside profile requests. Retain Phase 6 and Phase 7 performance records to check future changes.

### Phase 9 · coverage backlog from Phases 3–7
- Seek independently reviewed ancient and medieval GIS with explicit reuse rights, more regional dates and a commercial alternative to CShapes. Keep current coverage gaps until sources are licensed.
- Strengthen native names, contested chronology, government changes, successor evidence, local settlement biographies, city observations and local population and economy series. Expand empire milestones and complete early territorial series where supported.
- Add documented transport and trade networks, fine-scale population and climate, resource locations, irrigation and technological diffusion. Audit geographic crosswalks and statistical breaks by source and period.
- Broaden independently dated ground photography of daily life, Africa, South America and underrepresented topics. Seek verified diagrams and reconstructions, historical surveys, dated street-level pairs, more aligned comparisons, and stronger source-level uncertainty records.

### Phase 10 · quality backlog
- Reconcile territorial and statistical definitions and run independent historical and rights review. Verify thumbnail and source recovery when upstream revisions or rate limits intervene.
- Profile cold startup, image decode, repeated dual-camera gestures, playback on slow networks and actual memory on physical devices. Retest on Firefox after resolving the host crash. Include Safari and screen-reader users in device checks.
- Recheck narrow-screen control spacing, marker collisions, long place names, compact timeline and chart labels, text alternatives, era accents and reduced motion. Test links against later dataset releases and preserve camera state when data identifiers change.
- Compare the two cold-map timing methods in PERFORMANCE.md under stable load. Monitor first paint, phone pan and zoom, profile headings, viewer decode and shared-link behavior. Add continuous drag latency and sustained frame-rate sampling to the discrete action tests. Keep the full paired map key accessible while swiping and test date labels at extreme divider positions.
- Check gallery deep links for individual open images and expand date filtering beyond the associated society. Keep notices visible if a mobile panel changes height or a long localized title wraps.

## Phase 8 handoff

Discover includes 40 illustrated stops, 10 journeys and eight two-stop connections. See PHASE8.md for QA. No subsequent phase has begun.

- **Phase 9, coverage.** Prioritize independent institutional checks for six engineering entries listed in REVIEW_REPORT.md. Seek dated scenes, local sources and documented site coordinates for text-only locations. Deepen premodern, South American, Central Asian and African coverage. Separate site histories from present infrastructure inventories. Retain earlier political, statistics and commercial rights gaps, including CShapes and density licensing.
- **Phase 10, verification.** Profile heading and first artwork delivery remain variable. Repeat matched cold/warm samples on constrained phones, inspect WebKit first entry and canvas memory, restore Firefox testing, check screen readers and physical touch devices. Review selector widths, dense labels, credit readability and image crops across languages and aspect ratios.

## Phase 9 handoff

- Delivered three dated Roman extents, Roman infrastructure, medieval market examples, longer series, additional imagery and comparisons, 38 substantive accounts and 281 places. See PHASE9.md and REVIEW_REPORT.md for inventories and limitations. Previous numerical sections are historical checkpoints.
- Coverage backlog remains open. First verify a redistributable medieval political edition with explicit dates, provenance and uncertainty. Investigate regional sources beyond the Mediterranean. Track religious, administrative and cultural regions separately. ETH CShapes remains isolated and noncommercial. Expand early states, historical settlement observations, non-European urban comparisons, engineering sources and long series beyond population and GDP. Improve South American, Oceanian and Southeast Asian collection balance.
- Quality backlog for Phase 10, subject to approval. Review control reachability and density on real phones, assistive technology, cold-device profile load, crowded markets and small frontiers. Audit single-reference chronology and image associations with regional specialists. Strengthen primary citations for engineering including the telescope. Revisit input versioning, permission changes and third-party notices before publication.


## Phase 10 · outstanding release gates

The dated survey, library expansion, current observations, tests and visual audit are in FINAL_REPORT.md. Settlement groups, cultural geography and sovereign control remain separate. Regional estimates now address 21 dates within the old 200–1816 CE gap. Research remains open for intervening years, uncertain transitions, underrepresented regions, older site attestations, more primary engineering documentation and the sparse relationship graph.

Before wider distribution, verify Firefox in a compatible sandbox, real touch devices and assistive technology. Confirm deployment caching, repeat mobile profiling, and resolve distribution terms for CShapes, FAO-derived density, ODbL databases and editorial imagery. Treat missing cross-browser evidence and incomplete rights clearance as release gates. No subsequent phase has begun.

## Final polish checkpoint

Focused refinements after the Phase 10 handoff preserve the ten-phase scope. The reader and atlas sheets use shorter initial explanations. Mobile atlas framing, early polygon contrast, search isolation and linked comparison loading were revised. Compare keeps explicit modern selections, clamps incoming divider values and follows history. The runtime data remains identical to the Phase 10 package. See POLISH.md for checks and the outstanding verification limits. The historical and licensing gates above remain open. No deployment.

## Navigation reorganization

**Round 1 delivered.** Replaced eight mixed menu entries with five sections and a shared page bar. The directory is now a page at `#/library`. The atlas year survives moves between sections. Corrected the featured journey description on the Stories page, and Enter in Search no longer reopens the dialog. Datasets and existing addresses are unchanged. `tests/shell.spec.ts` covers the menu, section marking, map return, focus, sizes and accessibility.

**Next, subject to approval.** Map screen controls and opening view, then the Library, Stories, Compare and Data pages. Continue splitting `src/App.tsx` and `src/index.css` along the way.
