# Discovery and Journey Mode

## Since December 2026

Counts below describe earlier editions. The atlas was made smaller on purpose. See [FOCUS.md](FOCUS.md) for the rule, today's counts and the full list of cuts.

## Phase 10 · current scope

The curated collection now has 95 stops including 33 engineering projects, 25 journeys and 16 connected stories. See research/discovery.json, src/discover/stops.json and evidence/touch10.txt. Eight further site records have separate period and position evidence. The stops are viewing examples. Their dates can differ from the photographs, and a project does not supply a national border. Check the linked site and reference on reuse. Project specifications remain selective, and some context still depends on general reference sources.

## Earlier implementation record

Start at `/#/tours`. The older `/#/discover` still opens. Use `?path=water` for Across the water, `?path=capital` for a connection, `?item=padma` for one project or `?tab=Megaprojects` for the collection. Links use the same hash reader as profiles. The atlas stays mounted underneath. History records stops and the draw result so a shared destination is reproducible. A fresh tab does not reproduce unsaved camera state.

## Editorial model

- src/discover/stops.json supplies stable IDs, display dates, representative signed years, places, regions, subjects, short original narratives, art references and optional project measurements, sources, pins and comparison keys. The resolved inventory is [research/discovery.json](../../research/discovery.json).
- src/discover/routes.ts orders the stop IDs. Ten journeys have 39 stop placements. Eight two-node stories reuse stops. Preserve explicit relationship labels and distinguish thematic parallels from documented changes. A shared subject does not establish transmission or causality.
- Dates in prose take precedence over sorting years. Century and interval anchors support filters and comparison requests only. An image date can differ from the subject date. Inspect the caption and source for the difference. Broad era groups aid browsing and do not describe a universal chronology.
- Pins are approximate longitude and latitude on modern terrain. Site references use the cited project pages. A city reference locates a place, never a line, perimeter or historical capital claim. No coordinates means text location only. Geographic comparisons inherit the snapshot policy. Infrastructure shortcuts show an inventory with its own date.
- The optional urban share is World Bank SP.URB.TOTL.IN.ZS for a country and exact observation year. It cannot measure the population of a project or isolate its effects. The length illustration compares selected physical dimensions in metres, including different kinds of spans and heights.

## Interaction and maintenance

Discover.tsx loads on demand and shares the archive catalogue, comparison pane, series loader and image handling. Region, Era and Subject restrict eligible stops. Session storage retains seen IDs with an in-memory fallback. Exhausting a pool permits repeats. Context links use local metadata, including subject, profile, layer and time. There is no remote recommendation service.

Review source context, permissions, coordinate scope and photograph dates manually before adding an ID. Then run `node scripts/audit8.mjs` and inspect the regenerated inventory. Run the targeted Playwright tests and the 390 px touch sweep described in README.md. Structural checks alone cannot confirm historical interpretation. Keep per-work credits with all captures and derivatives.

## Phase 9 expansion

84 distinct stops include 22 engineering profiles. There are 22 journeys and 15 connections. Routes may share stops. Only 26 stops have explicit approximate pins. The other 58 use textual location evidence. The step rail now previews art alongside each numbered stop. Each project has a secondary link alongside the general reference. Institutional corroboration varies by claim, particularly construction details. SMEC describes Padma engineering. ESO corroborates the Mexican telescope's participation in the 2017 Event Horizon Telescope campaign.
