# Historical entities and source review

## Since December 2026

Counts below describe earlier editions. The atlas was made smaller on purpose. See [FOCUS.md](FOCUS.md) for the rule, today's counts and the full list of cuts.

## Phase 10 · current scope

The library now holds 81 sourced accounts, 173 milestone entries and 84 topic notes. All accounts have a linked work and 65 have a dated or modern map association. A topical link or one artifact alone is not a full cultural history. Eleven explicit relationships remain. See research/phase10-profiles.txt for the 43 new short accounts, research/references.json for links and research/audit10.json for per-profile coverage. The city file has 289 sites, including 115 with historical observations. The other records do not acquire a historical date through proximity. See [coverage audit](COVERAGE10.md).

## Earlier implementation record

See [source register](../../SOURCES.md), [identity model](../../src/library/schema.ts), [runtime models](../../src/library/records.ts), [coverage inventory](../../research/coverage.json) and [editorial records](../../research/profiles.txt).

## Identity and time

An editorial identity is permanent within the project. Use a unique, immutable slug, independent of a publisher, shape, capital or successor. Never recycle one. The 30 subjects span 19 ended historical scopes and 11 modern state profiles. These include civilizations and period-specific studies. The Classic Maya entry describes a cultural and chronological grouping, the Japan entry a postwar period. Neither date range defines the full history of the people. Entities without enough evidence stay map records. No worldwide count of distinct states is inferred from rows, names or codes.

EntityIdentity allows missing, approximate and uncertain dates, typed names and languages with overlapping periods, sourced government periods and geographic links. The reader consumes the stricter Profile contract. End null means an open editorial period. Scope dates use signed years, without zero. The tilde in the source means approximate. Event years carry their own precision. The exact-year convention does not certify an exact day. The coverage projection uses the review year for an open end. Date-dependent names use inclusive intervals. labelAt excludes provider-only and contested variants when choosing a default. For the current selection of dated map labels use src/data/names.ts and retain original names for inspection. A search alias alone never implies official usage. Native and alternate names are selective. Distinct government-period arrays are supported, while the current entries generally describe changes in prose, events and a government summary.

Each reviewed link to a map stores provider, original unit key and sample date or release. GW 365 is linked separately to the empire, USSR and federation. GW 640 changes from the Ottoman Empire to Turkey. GW 710 maps to Qing only in 1886 and 1900, retains China for the intervening observations, and links to the PRC only from the 1960 observation. See qing, china, chinese, ottoman, turkey, russian, soviet and ussr in research/references.json. Profile URLs never depend on these keys. The small maps tuples in the index use the GW code or an internal pointer into the generated unit table. Pointers 20000 and up must be regenerated with that table. Never persist them in a bookmark. Modern mode has an out-of-domain UI key and an edition marker of 0 in compact observation indexes. Neither is a civil date. A modern marker cannot resolve a BCE or CE input.

## Evidence and connections

One pipe-separated row per subject contains ID, name, semicolon-delimited aliases, type, region, era, start, end, extent, government, important cities, reference keys, overview, origins, development, legacy and dated event fields. Event keys follow the same order in research/events.json. Use original short prose about conditions, causes and consequences. Reference each event and relationship separately. Cite the factual sources behind the overview in the profile. Never convert a modern territory into an ancient geometry. Match the evidence's precision and describe conflicting interpretations. For an addition, review names, significant events, capital history, chronology, geography, imagery and links before compiling.

research/links.txt gives source ID, target ID, relation, start and end, explanation and source keys. The compiled directed edges are in research/relationships.json. Traverse them from either end while preserving the explanation. Multiple incoming and outgoing edges are valid. Partition, conquest, historical continuity, reorganization and diplomacy describe specific events. There is no universal successor operation. The 330 entry relates overlapping Roman histories. The Russian entry spans the intervening break between 1917 and 1922. No split implies a single legal successor.

The directory joins compact summaries, city name/date entries, edition units and GW name/status groups. Text matching folds case, accents and punctuation. A geographic area filter only shows tagged entries. The era facet is a single editorial classification or an indexed observation. A map result opens its displayed unit or the first listed observation. The historical search provides explicit year shortcuts. Hash routes such as /#/profile/ottoman keep the atlas mounted and inert beneath the reader. Browser history changes the reader. Returning restores the current tab's map. Opening a shared link in a fresh tab starts a fresh map context.

## Cities and capitals

A settlement ID groups reviewed names and point observations. Keep IDs stable across imports and disambiguate homonyms by scope. Sydney in Australia and Los Angeles in the US are explicitly differentiated from similarly named places in Canada and Chile. A record carries an edition or historical observation, source label, display name, approximate longitude and latitude, capital flag, provider, attribution and optional political association. The schema also allows establishment, type and significance. The existing evidence is primarily sampled points and capital status. A name shared by settlements, or the existence of a city today, is insufficient evidence for any earlier year.

Constantinople and Byzantium use the Pleiades site at selected dates. The late Ottoman observations use Constantinople in English with CShapes' Istanbul retained in the source field. See the Office of the Historian Turkey entry and the Ottoman references. The capital changes to Ankara in the later sample. Saint Petersburg drops the retrospective parenthesis Petrograd for pre-renaming January records. The dual monarchy's Vienna reflects a single provider field. Budapest is also identified in the profile. A capital marker covers only the stated observation. In 100, 500 and 1200 CE the year is an editorial viewing point for a broadly attested location. No site point is a surveyed ancient boundary. Modern cities use the separate Natural Earth settlement release. Coordinates and source notes load together on the first city request, with only the search index in the startup bundle.

## Editorial review separate from automated checks

The source review used the article, collection and document references indexed in research/references.json, with individual event references in research/events.json. The editorial pass checked the subject scope, origins, chronology, consequences and whether a map link would overstate continuity. It is an internal review without independent historian sign-off.

- Ancient Egypt, Achaemenid, Mauryan and Gupta subjects use dynastic or imperial scopes. Egypt's founding is conventional and the last Ptolemaic reign does not end Egyptian culture. Mauryan accounts differ by about a year. Gupta fragmentation is gradual.
- Roman and Byzantine political periods overlap. Distinguish the western court's end from eastern continuity. Ottoman capital terminology and the end of the sultanate were checked separately from the proclamation of Turkey.
- Mongol unity, the Angkorian court, Mali and Inca expansion are period-specific. The dates do not imply uniform territorial control or the disappearance of successor communities. Mughal deposition follows the 1857 convention. Qing abdication in February 1912 is distinguished from the 1911 revolution.
- Tenochtitlan and Mexico City share a site without automatic state continuity. Tikal Stela 29 uses the 292 CE reading in the Maya article. The UNESCO summary contains inconsistent era wording. Use it for site context. No single political outline was assigned to Classic Maya cities.
- For Austria-Hungary, the German and Russian empires, the USSR, Russia, Turkey and China, chronology was compared with the archive guides and diplomatic histories. Broader legal continuity remains a research question outside the documented connections.
- India, Pakistan and Bangladesh distinguish partition, constitutional change and independence. Ghana distinguishes independence and republican government. Japan uses the postwar constitutional scope. Australia distinguishes federation from later diplomacy. The USA and Mexico share a treaty event with separate national consequences. The US Constitution transcript spells out the 1787 date in words.

Event dates and citations were checked against the retrieved text. This does not guarantee that every sentence or alternate name has a separate citation. Independent regional review, further languages, richer city histories, disputed chronology and broader primary-source corroboration remain priorities.

## Reproduction

Use the full project. All HTTP inputs are offline preparation only. Keep Python assertions enabled. Use Python 3.12, Shapely 2.2.0, NumPy 2.5.5 and pyshp 3.1.14. Install the packages in a virtual environment. Preserve the original input bytes and record changes before accepting future releases.

1. Place the Admin 0 ZIP under its published name, the populated places ZIP as pop.zip and CShapes-Europe.geojson under its published name in a separate input folder. Links and rights are in SOURCES.md. The importers pin their archive hashes.
2. Save the JSON representation of each of the five Pleiades records as pl followed by the numeric place ID, with no extension. Save each Met API response from https://collectionapi.metmuseum.org/public/collection/v1/objects/ followed by its object number as the numeric ID with no extension. Save the corresponding primaryImageSmall under that number with a .jpg extension. Dynamic endpoints can change. Check rights and creator lists on every refresh.
3. Run `python scripts/verify-import.py /path/to/inputs` to rebuild in isolation and compare output bytes. This uses the retained 12 GW packs. To intentionally update, run `python scripts/expand.py /path/to/inputs` then `python scripts/library.py /path/to/inputs`. Inspect diffs before running `node scripts/library-audit.mjs --write` to update the report. Run `npm run coverage` and the full browser suite.
4. Review references, rights, event ordering and source changes manually. Keep all three notices with extracts. Do not ship raw reference articles.

The audit checks IDs, type, chronology, coordinates, geography crosswalks, event and relationship references, name validity, observed capitals, licensing, media presence, source indexes, regional packs and hash drift. It projects evidence into the existing Collection audit with 15 cells per profile. Only political context, cities and important events are marked partial. Other categories remain unresearched here, even where a narrative mentions another topic. No completion percentage is inferred. Detailed field and city inventories, gaps and separate historical feature counts are in research/coverage.json.

## Map links
Phase 5 connects six reviewed event locations to profile records. Political and city identities remain independent of thematic keys. Modern series link to a profile only within the reviewed modern crosswalk and from its recorded start year. The feature index remains separate from profile search.

## Linked art
Profiles reference the archive via the existing profile ID. The 30 linked galleries supplement the five older Met reproductions, which keep their original credits. The profile sidebar, timeline and city sheet all use the shared viewer. Namesake cities require a geographic check before adding works. The existing exact name joins apply only to this inventory. A photograph of a modern site carries its own date regardless of the selected map year.

## Phase 7 · contextual exploration
The society spread uses the same 30 editorial IDs and topic records. Maps use edition-specific identifiers. Settlement timelines follow 79 city identities across 355 observations, with 40 multi-date series. The imperial timeline uses the fifteen Empire profiles and their explicit mapped dates where available. See [comparison coverage](../../research/comparison-coverage.json). The shortcuts in entity, city and territory panels preserve the subject without inferring continuity.

## Phase 9 collection

The eight additions are Sumer, the Kingdom of Aksum, Great Zimbabwe, Songhai, Srivijaya, Majapahit, the Timurid dynasty and Chimú. All have original introductions, development, selected facts, milestones, readings, linked art and citations. None is assigned a speculative boundary. No automatic successor relationships. Dates are approximate editorial spans. Some are a conventional focus period for a society rather than dates of legal incorporation. Use research/phase9-profiles.txt and research/references.json for editorial review. Of 281 place IDs, 107 have historical observations. The other 174 are modern-only references. Historical points include 34 Pleiades examples and eight market anchors.
