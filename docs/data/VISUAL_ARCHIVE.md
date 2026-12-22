# The visual archive

## Since December 2026

Counts below describe earlier editions. The archive now has 427 works: 200 from Cleveland, 83 from Wikimedia Commons, 66 from the Smithsonian, 43 from the Metropolitan Museum of Art and 35 photographs from Flickr found through Open Images. A record with a `facts` link says where the facts about its object were checked. Smithsonian records are matched by the museum’s own title, date and place, and only items marked CC0 are used. The atlas was made smaller on purpose. See [FOCUS.md](FOCUS.md) for the rule, today's counts and the full list of cuts.

### Objects beside the globe

[research/finds.txt](../../research/finds.txt) has three parts. The first gives an archive id, a short name and, where a date is a range, the last year. The second gives the objects for each date on the timeline, best first. The third lists the fourteen scenes of the opening: a date, one of its objects, the place where it was made or found as the archive words it, the position of that place, and the side of the page it stands on. `scripts/finds.mjs` reads the first year from the archive's date, checks that every object was made near its date on the timeline and writes `src/world/finds.json`.

| Date on the timeline | An object may be this far away |
|---|---:|
| Before 1400 BCE | 500 years |
| 1000 BCE | 250 years |
| 660 BCE to 999 CE | 125 years |
| 1000 to 1699 | 75 years |
| 1700 to 1899 | 35 years |
| 1900 to today | 25 years |

The object always shows its own date as the museum gives it. "c." is written out as "about", and later additions to an object are left to the gallery. A cut-out is saved with its longer side at 420 pixels. The objects of the opening are also saved at 860 pixels in `public/finds/large`, and each is loaded only shortly before it is shown. The positions were set by hand from the place the archive names. A country is marked near its middle or in the region where the object was made. To add one, put a cut-out named by its id with a transparent ground in a folder, add the lines and run `node scripts/finds.mjs <folder>`. Only CC0 and public domain works may be cut out. Look at each cut-out beside its original: the tool once kept the emblem of a flag and dropped the flag.

## Phase 10 · current scope

The archive now has 595 distinct works across all 81 profiles and all 15 subjects. The 1,404 resized WebP variants total 109,955,812 bytes. The 50 comparison images are separate. Retain individual source URLs, creator, displayed subject dates, creation dates, transformations and share-alike versions. An object or a modern view can illustrate a subject without depicting an event directly. Published attribution is in public/visual/index.json. The original-file audit used scripts/inputs10.py with the retained acquisition cache. See evidence/inputs10.txt for rights counts.

## Earlier implementation record

Reviewed 12 December 2026. This gallery is a selection of 259 distinct works. It lives alongside the five older Met reproductions. Use the archive filters, a profile's gallery, a topic's illustration strip or an illustrated selection panel. Opening a picture shows its uncropped image, date, kind, caption and related context. Use the disclosure for creator, institution, attribution, rights and source. The arrows and Escape also work from the keyboard.

## Provenance and reuse

* [Cleveland Museum of Art](https://www.clevelandart.org/open-access) · 208 CC0 object records with matching museum web reproductions. Consult the [collection repository](https://github.com/ClevelandMuseumArt/openaccess) and [catalog CSV](https://media.githubusercontent.com/media/ClevelandMuseumArt/openaccess/master/data.csv). The selection used the open-access designation, stable object identifier, accession number, creator, credit line, culture, production date, medium and linked web image. The retrieved CSV SHA-256 was `f5653ff8c535994e91c15784602d6eaf4cf118b0924a9d09a9c0861e2060a70e`. The master branch can change. Object-level references supersede general collection descriptions. Museum attribution is retained as a courtesy under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
* [Wikimedia Commons](https://commons.wikimedia.org/) · 51 selected file records. The file page is the source for the original title, author, context and license. The acquisition URL may point to the Commons preview when a larger edition was unavailable. Preserve artist and photographer attributions, retain file history links and identify WebP conversions and display crops. Where several licenses are offered, follow the particular grant listed in the registry. Public domain status can depend on jurisdiction. A public domain mark records a finding, not a new grant.
* The combined set comprises 211 CC0, 16 public domain, three CC BY 2.0, one CC BY 3.0, eight CC BY-SA 2.0, seven CC BY-SA 3.0 and thirteen CC BY-SA 4.0. Include the author, work identification, source URL, license link, supplied credit and modifications for attributed works. Share adaptations of individual BY-SA images with the indicated same-license terms. The remaining project and its datasets retain their separate terms. Preserve public/visual/NOTICE.txt and the full index with any distribution. A screenshot containing a reproduction still needs its credit.
* Previous CShapes CC BY-NC-SA 4.0 and density CC BY-NC-SA 3.0 IGO restrictions continue. See SOURCES.md, LAYERS.md and the public data notices. The site as a whole has no commercial clearance.

## Interpretation and associations

The [curated pins](../../research/visuals.json) are the reproducible input. IDs use the museum object number or a stable filename-derived key for Commons. Keep IDs stable across metadata edits. Each record supplies title, original file name where applicable, caption, alternative text, object type, place or attribution, linked profile ID when appropriate, optional event year, one of fifteen category numbers, region, profile era, creation and subject dates, creator, provider, attribution, source, license, terms, contextual note, acquisition URL and source SHA-256. Image dimensions and responsive variants are added in [the distribution manifest](../../public/visual/index.json). The runtime shape is in src/visual/catalog.ts. The acquisition date for this edition is 2026-12-12.

A work may relate to a society through its site, historical subject or associated material culture. Regional and era filters follow that association. Use the printed date for creation. For example a modern photograph at Giza belongs under Ancient Egypt. The region assigned to a transregional empire may differ from the object's production site. The Mongol group includes Yuan China and labels that context. The 31 independent works from Edo Japan, Africa and Oceania have no assigned profile. The classification of photographs before 2000 as historical and later ones as modern is an editorial convention. A museum photograph of an artifact is cataloged by the object and its production period. A missing maker is recorded as unlisted. Catalog identifications and approximate chronologies are subject to revision.

Seven records illustrate six event years across five profiles. These are contextual associations. The walls shown with 330 CE are later. The Catalan Atlas dates to 1375 and illustrates the reputation of Mansa Musa after his pilgrimage. The 1453 manuscript and much later painting are interpretations. The event association never changes the work's own date. Further matches would require a reviewed event ID if different events shared an entity and year. Only selected city names have suitable photographs. Revisit the name joins before extending the city set. Use geographic identifiers for homonyms. Port contexts use reviewed Natural Earth IDs. No image supplies evidence of political control or a statistical observation.

## Repeat the workflow

1. Obtain the full project, install the locked packages with npm ci and make curl available. No remote provider is needed to run the bundled gallery. To acquire the selected edition again, run `node scripts/visuals.mjs /tmp/atlas-images`. The optional argument is an external cache of source bytes named by asset ID without extension. The importer reads existing cache entries or fetches the pinned URL. It checks SHA-256 before decoding. A provider can throttle requests, revise derivatives or withdraw a URL. Stop and recheck the record and permissions if the hash differs. Never relax a pin merely to pass a build.
2. Sharp auto-orients images and resizes inside 360 × 504, 900 × 1260 and 1800 × 2520 pixel boxes without enlargement. Quality is 78 for thumbnails and 85 for larger files. Equal widths are skipped. Filenames contain a digest of the derivative. The original upstream download is kept outside the runtime. The index uses a plain JSON copy for review and a matching gzip pack for the client. Serve .bin as binary and avoid setting Content-Encoding to gzip on that pack. Hash-named WebPs can be served with immutable caching. Revalidate the index across releases.
3. Run `node scripts/audit-visuals.mjs` or `npm run coverage` from the full project. The audit checks identity, categories, credit fields, URLs, profile IDs, event years, uniqueness, variant headers, sizes and digest prefixes and emits [counts](../../research/visual-coverage.json). It checks consistency, not the truth of attributions. Review changes to the image, rights and caption together.
4. Run the build and tests. Inspect the shelf at narrow fit-world, the full viewer at narrow and wide aspect ratios, missing-image fallbacks and the narrative links. Capture with scripts/capture6.mjs. Use scripts/review.py only from the full QA workspace with captures in place. The review samples alone cannot run the complete app.

## Phase 7 · paired views
The 259-work catalog remains unchanged. The catalog loader is now shared with profile rendering. Compare also offers nine pairs from a separate [dated registry](../../research/pairs.json). Keep the two captions and source credits visible. Only the six satellite sequences permit wiping across frames. [Methods, licenses and regeneration](COMPARISON.md) explain how to review later additions.

Phase 8 reuses 37 archive works and three comparison images. See research/discovery.json for the associations. Keep the object caption, creator or institution and license links with the viewer. A later photograph illustrates a surviving site at the time of photography.

## Phase 9 inventory

542 works, including 272 new CC0 Cleveland Museum of Art records and 11 new attributed Commons views. New additions span all ten editorial regions, with comparatively few from South America and Oceania. There are 1,266 checked WebP variants totaling 99,374,112 bytes. The 107,657-byte gzip catalog is loaded on demand. Comparison imagery is counted separately. Use research/visuals.json for source hashes and public/visual/index.json for renditions. A title, subject or depiction date must never substitute for a photograph's creation date.
