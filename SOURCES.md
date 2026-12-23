# Source and licensing registry

## The objects beside the globe · December 2026

- 166 famous or important objects stand beside the globe, up to five for each date, the best known first: 50 from the Cleveland Museum of Art, 43 from the Metropolitan Museum of Art, 37 from the Smithsonian, 35 photographs from Flickr and one from Wikimedia Commons. The museum pictures are CC0. The 36 photographs are CC BY 2.0 or 3.0. The list, with the years each object may have been made, is [research/finds.txt](research/finds.txt). `node scripts/finds.mjs --check` fails when an object stands too far from its own date, is not in the archive or is not free to change.
- **The Metropolitan Museum of Art.** 43 [open access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) works, fetched from the museum's public data on Google Cloud (`storage.googleapis.com/gcs-public-data--met`). The museum's own site could not be opened from this workspace, so titles, dates and places were confirmed through search results for each object's page.
- **Photographs from Flickr.** Famous objects in museums without open pictures, and the machines of our own time, were found in [Open Images](https://storage.googleapis.com/openimages/web/index.html), a list of CC BY 2.0 photographs. Each record names the photographer, links to the photograph and the licence, and says that the background was removed. The date is the object's. The list does not give the year of the photograph.
- **Facts.** A photograph is not evidence for what it shows. Each of the 35 records has a `facts` link to the museum, maker, paper or reference work where the object's date and story were checked, through search results. The gallery and the panel show it.
- **AI.** No free picture of a present-day AI machine was found. The graphics card shown is a GeForce GTX 590 of 2011. It carries two of the chips of the GTX 580, the card on which AlexNet was trained in 2012 ([paper](https://cacm.acm.org/research/imagenet-classification-with-deep-convolutional-neural-networks), [maker](https://nvidianews.nvidia.com/news/nvidia-geforce-gtx-590-is-world-s-fastest-graphics-card)). It is not said to be the card that was used.
- The cut-outs in `public/finds` were made from the archive's own pictures with [rembg](https://github.com/danielgatis/rembg) (MIT) and its general model, [IS-Net](https://github.com/xuebinqin/DIS) (Apache 2.0). Where it left something out or in, the outline was corrected by hand. Reflections on the glass in front of the Rosetta Stone were toned down, and its record says so. Every one was compared with its original. The tool is not part of the site.
- The fourteen small travellers of the opening were drawn for this site. They are ornaments, not records. The kinds of boats, animals and machines were chosen from general knowledge and not checked one by one against a source, so the page gives them no name, place or date.
- The front page no longer names the map sources. The credits and licences for the maps are unchanged on the Sources page, at the foot of the other pages, in the event panel and in the list of places.

## The focused atlas · December 2026

- **Turning points.** 108 events, each with its own sources in [research/moments.txt](research/moments.txt), shown in the event's panel. Most link to Wikipedia, with museums, UNESCO and archives where one was found. Facts were checked through search results, because this workspace could not open most reference sites. 66 events have an exact day and 12 a month. Days before 15 October 1582 follow the Julian calendar.
- **Seven new societies.** Their sources are in `public/library/<id>.json` and at the foot of each page.
- **Maps before 1886.** Still [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria), CC BY 4.0, now a selection of its polities for each date. The outlines are unchanged. The three maps from the Ancient World Mapping Center and the six from CShapes Europe are no longer used. The Center's roads and aqueducts still are.
- **New pictures.** 29 CC0 works, now 52, from [Smithsonian Open Access](https://www.si.edu/openaccess), fetched from its [public data on AWS](https://registry.opendata.aws/smithsonian-open-access/), and 7 files from Wikimedia Commons. Each keeps its museum record, author and date in [research/visuals.json](research/visuals.json).
- What was cut and why is in [docs/data/FOCUS.md](docs/data/FOCUS.md).

## Added in the rebuild · December 2026

The rebuild reuses the maps, series, records and pictures described further down. It adds the sources here. Reference pages were checked through search results, because this workspace could not open them directly. Check a page itself before quoting it.

- **Relief and sea floor.** [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), with the credits it asks for in [public/planet/NOTICE.txt](public/planet/NOTICE.txt).
- **World population to 1950.** [Historical Estimates of World Population](https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html), US Census Bureau. Lowest and highest of several published estimates. From 1960 the World Bank series SP.POP.TOTL.
- **Typeface.** [Commissioner](https://github.com/kosbarts/Commissioner), OFL 1.1. The licence travels in [public/runtime-licenses.txt](public/runtime-licenses.txt) with those of React, Earcut, Vite and Rolldown. Run `python3 scripts/notices.py` after changing a dependency.

### Pigments

Hex values are chosen by eye to suggest the material. They are not measurements.

| Age | Material | Date shown | Reference |
|---|---|---|---|
| Egyptian blue | Egyptian blue | from about 3100 BCE | [source](https://edu.rsc.org/resources/egyptian-blue/1625.article) |
| Egyptian blue | Red ochre | far older | [source](https://www.webexhibits.org/pigments/intro/antiquity.html) |
| Egyptian blue | Malachite | Predynastic onward | [source](https://www.webexhibits.org/pigments/indiv/overview/malachite.html) |
| Egyptian blue | Orpiment | ancient Egypt | [source](https://www.webexhibits.org/pigments/indiv/overview/orpiment.html) |
| Fired iron | Attic black gloss | 7th to 4th centuries BCE | [source](https://www.metmuseum.org/essays/athenian-vase-painting-black-and-red-figure-techniques) |
| Fired iron | Tyrian purple | dye works from about 1100 BCE | [source](https://doi.org/10.1371/journal.pone.0321082) |
| Fired iron | Terracotta | fired clay | [source](https://www.worldhistory.org/article/241/firing-athenian-black-and-red-figure-vases/) |
| Cinnabar and Han purple | Cinnabar | Roman and Han walls | [source](https://edu.rsc.org/resources/roman-commerce-in-pigments/1959.article) |
| Cinnabar and Han purple | Han purple | Zhou to Han China | [source](https://collections.asianart.org/han-purple/) |
| Cinnabar and Han purple | Verdigris | classical onward | [source](https://www.webexhibits.org/pigments/indiv/overview/verdigris.html) |
| Lapis and gold | Ultramarine | Bamiyan murals, 5th to 10th centuries | [source](https://journals.ub.uni-heidelberg.de/index.php/monsites/article/view/22986/16753) |
| Lapis and gold | Gold cloisonné | from about the early 200s | [source](https://www.britishmuseum.org/exhibitions/silk-roads/sri-lanka-suffolk-sutton-hoo-and-silk-roads) |
| Lapis and gold | Maya blue | peak use around the 8th century | [source](https://en.wikipedia.org/wiki/Maya_blue) |
| Celadon | Celadon glaze | Longquan, about 950 to 1550 | [source](https://en.wikipedia.org/wiki/Longquan_celadon) |
| Celadon | Goryeo celadon | Korea, 918 to 1392 | [source](https://www.worldhistory.org/article/945/korean-celadon-pottery/) |
| Blue and white | Underglaze cobalt | Jingdezhen, 14th century | [source](https://www.vam.ac.uk/articles/chinese-blue-and-white-ceramics) |
| Blue and white | Lead-tin yellow | about 1300 to 1750 | [source](https://colourlex.com/project/lead-tin-yellow) |
| Blue and white | Vermilion | medieval workshops | [source](https://www.webexhibits.org/pigments/indiv/overview/vermilion.html) |
| Cochineal | Cochineal | Mexico, then the world after 1521 | [source](https://www.getty.edu/news/the-bug-that-had-the-world-seeing-red/) |
| Cochineal | Smalt | 16th to 18th centuries | [source](https://colourlex.com/project/smalt/) |
| Cochineal | Lead-tin yellow | fades out by 1750 | [source](https://colourlex.com/project/vermeer-the-milkmaid/) |
| Prussian blue | Prussian blue | Berlin, about 1704 to 1706 | [source](https://www.webexhibits.org/pigments/indiv/history/prussblue.html) |
| Prussian blue | Scheele’s green | 1775 | [source](https://epe.lac-bac.gc.ca/100/201/300/arts_and_opinion/2015/v14_n3/2013_v12_n1/ball.htm) |
| Prussian blue | Cobalt blue | 1802 | [source](https://www.webexhibits.org/pigments/indiv/history/coblue.html) |
| Mauveine | Mauveine | 1856 | [source](https://www.sciencehistory.org/education/scientific-biographies/william-henry-perkin/) |
| Mauveine | Viridian | patented 1859 | [source](https://colourlex.com/project/viridian) |
| Mauveine | Cadmium yellow | on sale from the 1840s | [source](https://www.nationalgallery.org.uk/upload/pdf/roy2007.pdf) |
| Titanium white | Phthalo blue | 1935 | [source](https://cameo.mfa.org/wiki/Phthalocyanine_blue) |
| Titanium white | YInMn blue | 2009 | [source](https://chemistry.oregonstate.edu/chemistry-news-events/yinmn-blue) |

### Representative sites

One point for a society that has no mapped extent. Positions are approximate and mark a well-known site, never a territory.

| Site | Society | Longitude, latitude | Reference |
|---|---|---|---|
| Great Zimbabwe | zim | 30.933, -20.267 | [source](https://whc.unesco.org/en/list/364/) |
| Babylon | babylon | 44.455, 32.5188 | [source](https://whc.unesco.org/en/list/278/) |
| Nineveh | assyria | 43.1599, 36.3608 | [source](https://pleiades.stoa.org/places/874621) |
| Cahuachi | nazca | -75.1167, -14.8186 | [source](https://en.wikipedia.org/wiki/Cahuachi) |
| Rano Raraku | rapa | -109.2886, -27.1247 | [source](https://www.eisp.org/756/) |
| Petra | petra | 35.44194, 30.32861 | [source](https://whc.unesco.org/en/list/326/) |
| Hampi | hampi | 76.46222, 15.33444 | [source](https://whc.unesco.org/en/list/241/) |

## Phase 10 · current scope

Consulted 13 December 2026. [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256) is a CC BY 4.0 source for 29 new selections. Retain [credit and changes](public/maps/NOTICE.txt), [methods](docs/history/PHASE10.md) and [source record](research/clio.json). The older CShapes layers remain noncommercial share-alike. The ETH data license is separate from R software licensing. Cliopatria can support commercial adaptations of its own records. Its annual estimates are not interchangeable with January ETH records. AWMC derivatives require their own ODbL compliance. The density layer includes FAO terms in public/layers/NOTICE.txt.

The new accounts use original summaries with World History Encyclopedia, UNESCO, Britannica and other references linked per entry. A citation is not permission to copy prose. The Cleveland, Smithsonian and Commons pictures have per-work credits. The separate image pairs include 42 NASA editorial images. Keep the original terms with every copy. Do not treat a museum accession, an open website or a source's publication year as an image license or a depicted date. Preserve credit for the Paris pictures in public/pairs/NOTICE.txt.

Run scripts/notices.py after dependency installation to write the rights text for Commissioner, Earcut, React, React DOM, Scheduler, Vite and Rolldown. Reassess after any lockfile update. Current review is technical provenance work. It does not grant commercial rights, clear trademarks or establish legal status in every jurisdiction.

## Earlier implementation record

For Phase 4 use [Statistical evidence and GIS decisions](docs/data/STATISTICS.md), [machine-readable register](research/indicators.json), [series notice](public/series/NOTICE.txt) and [reading citations](src/studies/notes.json) alongside the retained resources below. All new statistical sources were reviewed 2026-12-12. See src/studies/early.json for the separate Census compilation.

## Phase 3 sources

Provider pages, data, rights and editorial references checked on 2026-12-12 UTC. The following register, [article URL inventory](research/references.json), [event keys](research/events.json), object metadata in each profile and contributor credits in [cities](public/library/cities.json) form the provenance record. Phase 1 and 2 retrieval timestamps were not independently recorded here. Their existing manifests and attribution remain authoritative. Dates below distinguish this review from source publication.

## Geography

- **ETH Zurich, CShapes 2.0.** [Data, citation and terms](https://icr.ethz.ch/data/cshapes/) · [original archive](https://icr.ethz.ch/data/cshapes/cshapes_2.0.tar.gz). Phase 2 import retained. Schvitz, Rüegger, Girardin, Cederman, Weidmann & Gleditsch (2022). Gleditsch–Ward membership with dependencies. Legal borders and capital fields at twelve January observations from 1886 to 2019. See [methodology and original transformation](DATA_ARCHITECTURE.md) and [credit](public/history/NOTICE.txt). Selected capital coordinates and labels from the retained packs were grouped into dated city observations. Capname may be retrospective. Excluded pre-independence GW 750, ambiguous 1960 Pakistan capital, wartime France in 1945 and other questionable observations. One capital field cannot describe all seats of power.
- **ETH Zurich, [CShapes-Europe](https://icr.ethz.ch/data/cshapes/CShapes-Europe.geojson)**. Retrieved 2026-12-12. No separate semantic release number found. Pin the SHA-256 in scripts/expand.py. The [same provider page](https://icr.ethz.ch/data/cshapes/) explicitly describes this as the European series of CShapes, lists it alongside 2.0, provides a specific citation and gives CShapes a common license. No contrary Europe terms found. Cite Cederman, Girardin, Müller-Crepon and Pengl (2025), *Nationalism and the Transformation of the State*, Cambridge University Press. Retain [full notice](public/maps/NOTICE.txt) and base credit. 322 features in the input, annual From/To spans covering 1816–2023. Six editorial selections take inclusive active rows for a whitelist of up to eleven units. United Kingdom, Netherlands, Belgium, France, Switzerland, Spain, Portugal, Italy, Greece, Sweden and Denmark where represented. Revisit of the Phase 2 deferral. Omitted misleading early Austria-Hungary and Germany records and many others. Dates represent the provider's annual convention, with no claim of exact day or overseas extent. No systematic uncertainty flag. Even solid boundaries are generalized. An unfilled area is unassessed.
- **Rights for both ETH series.** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) permits copying, distribution and modification for noncommercial purposes with appropriate credit, source and license links, retained notices and indication of modifications. Share adapted data under the same terms. Do not add further restrictions or technological locks. No endorsement. Preserve these terms for the adapted polygons, indexes, extracts, city records derived from them, samples and corresponding depictions. Separate source files and adapters facilitate replacement. Commercial use of the atlas with this material requires permission or a suitable replacement. Revisit any mixed or monetized distribution with the rights holder. Do not infer data rights from software licenses.
- **Natural Earth, [Admin 0 Countries 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries/)**. [ZIP](https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip) · 5.1.1 dated 2022-05-12 in the [changelog](https://github.com/nvkelso/natural-earth-vector/blob/master/CHANGELOG), [release tag](https://github.com/nvkelso/natural-earth-vector/releases/tag/v5.1.1). Global de facto cartographic default with exceptions. All 242 units retained including dependencies and indeterminate areas. TYPE and BRK_DIFF inform whole-unit dashes. No attempt to adjudicate sovereignty. Competing lines, precise small borders and changes since release are outside scope.
- **Natural Earth, [Populated Places 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/)**. [ZIP](https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_populated_places.zip) · 5.1.2 dated 2022-05-13. Selected modern capital flags and settlement coordinates. No inference of historical foundation, population or continuous capital status. Filter country codes for ambiguous names. Both Natural Earth inputs retrieved 2026-12-12. [Public domain](https://www.naturalearthdata.com/about/terms-of-use/) permits reuse, redistribution, commercial use and adaptation. Credit given voluntarily. The retained natural background is specified in DATA_ARCHITECTURE.md.
- **[Pleiades](https://pleiades.stoa.org/help/using-pleiades-data)**, Ancient World Mapping Center and Institute for the Study of the Ancient World. Records [423025](https://pleiades.stoa.org/places/423025), [579885](https://pleiades.stoa.org/places/579885), [727070](https://pleiades.stoa.org/places/727070), [520985](https://pleiades.stoa.org/places/520985) and [599636](https://pleiades.stoa.org/places/599636), live JSON as retrieved 2026-12-12. Edited English labels, representative points and illustrative years within attested periods. [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) permits adaptation and redistribution including commercial with credit, source and terms, changes identified. Per-place credits and URLs travel with each record. A marker represents an approximate site. Rome, Constantinople and imperial context also use the Roman and Byzantine profile references. These are seven observations at five sites across 100, 500 and 1200 CE, without political outlines.

## Earlier GIS decisions

- Rechecked [historical-basemaps](https://github.com/aourednik/historical-basemaps) for ancient, medieval and early modern alternatives. Its own introduction calls for independent comparison. Mixed cultural areas, adaptations from disparate maps, overlapping entities, unresolved source rights and uneven lineage prevent accepting these as dated political borders. The GPL repository text does not resolve provenance for every feature. See the Phase 2 candidate table for scope.
- [Harvard Mapping Past Societies data availability](https://darmc.harvard.edu/data-availability) includes an approximate France diocesan layer around 1000 CE based on historical ecclesiastical geography and climate reconstructions covering late antiquity and medieval centuries. The page identifies CC BY-NC-SA 4.0. Neither ecclesiastical administration nor climate observations demonstrate political control. Deferred for subject-specific evaluation. A UNC AWMC map-files path returned a missing-page response. No separate reusable political edition was established there.
- Pleiades provided usable early settlement evidence. No acceptable political polygons identified for 3000 BCE through 1800 CE in this review. Earliest integrated regional boundaries are 1816. Contemporary Natural Earth cannot fill the historical gaps. These checks are a candidate review, not an exhaustive survey of world archives.

## Editorial evidence and images

Original summaries cite 71 article and document URLs in research/references.json. Articles were accessed for research only. No wholesale text redistribution or open license is assumed. Where no reliable edition date was supplied in the extracts, the access date applies. Britannica and World History Encyclopedia are edited general references used for chronology, context and names. Interpretations and especially ancient dates can vary. The Met's essays provide material and dynastic context. UNESCO site descriptions support particular urban and archaeological claims. U.S. National Archives transcriptions support constitutional and treaty events. State Department historian country pages establish diplomatic dates, with a US perspective and limited domestic coverage. The Australian National Museum supplies the federation context. The historical diplomatic Milestones collection is archived and used only for the named periods. See LIBRARY.md for the separate content review and gaps.

The Metropolitan Museum of Art [open access policy](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) makes marked public-domain collection images available under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Verified isPublicDomain and primaryImageSmall in the collection API for objects 544478, 251476, 449533, 309944 and 453350. Retrieved 2026-12-12. Redistribution and adaptation including commercial use permitted. The five images are the museum's smaller renditions, served locally on demand. Retain creator, title, medium, credit, object date and link when supplied. Missing creator or camera date remains unknown. The Delhi work depicts a later furnished interior. The image is evidence of a representation, not a photograph of the early Mughal court. Existing valley artwork remains labeled as decorative AI artwork.

## Phase 5 registry
Read [layer methods and research decisions](docs/data/LAYERS.md), [source hashes, original URLs, editions, matching keys and licenses](research/layers.json), [candidate list](research/layer-urls.txt) and [distribution notice](public/layers/NOTICE.txt) together with the separate administrative, historical, library and statistical notices. Added public-domain Natural Earth roads, railroads and ports, WRI and contributors under CC BY 4.0, and a separate density extract retaining attribution and CC BY-NC-SA 3.0 IGO terms. The event references combine original narratives and Natural Earth city locations. No additional historical political source was cleared. Commercial redistribution of the whole bundle remains restricted.

## Phase 6 image rights
See [visual register](research/visuals.json), [distribution manifest](public/visual/index.json), [rights notice](public/visual/NOTICE.txt) and [acquisition](docs/data/VISUAL_ARCHIVE.md). Cleveland Museum of Art, Metropolitan Museum of Art and Smithsonian CC0 images, Flickr photographs under CC BY 2.0 and Wikimedia Commons works are separately licensed. Each work keeps its own author, URL, terms and credit. The new collection does not relicense the statistical or territorial layers. CShapes remains CC BY-NC-SA 4.0. Check the density source terms in LAYERS.md before redistribution.

## Phase 7 additions · 12 December 2026
The [pair registry](research/pairs.json) and [credit guide](docs/data/COMPARISON.md) cover 12 NASA Earth Observatory satellite views and six individually reviewed Wikimedia Commons photographs. Keep the [adaptation notice](public/pairs/NOTICE.txt), creator names, source and terms links with copies. Two images have share-alike licenses, the 2014 Tower Bridge and 2025 Grand Central photographs, each at its own license version. The 1985 MTA view requires attribution. Keep NASA credits and follow the agency guidelines. The comparison route adds no new statistical or territorial source. The limitations and noncommercial terms for the existing CShapes and density data remain in force.

## Discovery · Phase 8

[Resolved inventory](research/discovery.json) records each work and source. Follow ref and relatedSource for project references and additional context. English Wikipedia supplies project reference facts and approximate anchors. Original descriptions summarize selected facts. Independent sources include UNESCO, Encyclopaedia Britannica, National Museum of Australia, Tower Bridge and Grand Central. See REVIEW_REPORT.md for uneven corroboration. Four city anchors reuse Natural Earth populated places (public domain). Statistical context retains the World Bank attribution in STATISTICS.md. No new media acquisition. Preserve all individual archive and pair credits and inherited restrictions.

## Phase 9 review · 13 December 2026

The [raw manifest](research/phase9.json) records the editions by SHA-256. [Pleiades](research/pleiades9.json) has separate per-place pins. The inventory and notices in each public data directory travel with the application.

- [Ancient World Mapping Center](https://github.com/AWMC/geodata) GeoJSON README specifically licenses this format under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit Ryan Horne, Gabe Moss, AWMC contributors, Barrington Atlas of the Greek and Roman World and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Commercial use is possible subject to attribution, notice and database obligations. Retain the downloadable adapted packs and script under the database terms. These are separate from ETH-derived material and cannot replace CShapes for modern history.
- Included only Roman political shading with explicit years. The inspected Alexander and Persian extents lack unambiguous snapshot dates. No medieval polygon edition cleared both historical and rights checks. [CHGIS](https://chgis.fas.harvard.edu/) is administrative geography with its own access and reuse terms. [Euratlas](https://www.euratlas.net/) map access does not establish republication rights. [OpenHistoricalMap](https://www.openhistoricalmap.org/) requires feature-level provenance and completeness review before using boundaries. See earlier evaluations of historical-basemaps and Harvard layers. ORBIS network models cannot establish exact trade itineraries. No new defensible early borders for Egypt, Mesopotamia, Persia, South or East Asia, caliphates, Byzantine, Mongol, African, American or Southeast Asian states. No commercial substitute for both ETH series identified.
- [Pleiades](https://pleiades.stoa.org/) CC BY 3.0. Contributor strings and permanent links retained with each place. [Natural Earth](https://www.naturalearthdata.com/) public-domain 1:50m populated places supply modern references and trade anchors. See scripts/trade9.py for the eight source links, editorial notes and time anchors. New profile references and original summaries are in research/phase9-profiles.txt. Most have only one synthesis, so chronology is approximate and further regional review is desirable.
- OWID upstream metadata names CC BY 4.0 for the Maddison 2023 release, HYDE 3.3 and Gapminder. See public/series/NOTICE.txt and research/indicators.json. Reuse country sources as directed by the Maddison Project. Excluded the post-1949 population segment from this extract. Retain existing CShapes and FAO restrictions wherever applicable.
- [Cleveland Museum of Art](https://www.clevelandart.org/open-access) open-access CC0 records, individually licensed Commons views, NASA Earth Observatory factual editorial satellite sequences. See research/visuals.json and research/pairs.json for original files, creators, dates, licenses and attribution. Public archive records and engineering accounts are factual references, not permission to copy their prose.
- [SMEC](https://www.smec.com/project/padma-multipurpose-bridge/) corroborates the Padma crossing. See the stop records for UNESCO, Britannica and architectural references. Technical specifications should be rechecked against primary project documentation before engineering use. The [European Southern Observatory](https://www.eso.org/public/news/eso1907/) confirms the Large Millimeter Telescope’s participation in the 2017 campaign. Institutional telescope construction pages were inaccessible. Diameter and construction dates still depend on secondary evidence.
