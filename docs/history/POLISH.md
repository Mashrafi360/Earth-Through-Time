# Earth Through Time · final polish

This focused pass preserves the prior Phase 10 delivery in its original ZIPs. No site was deployed.

- Profiles, Discover and contextual panels keep primary facts, imagery and scope in view. Longer narratives open inline. Government, site precision and boundary provenance can be expanded. The existing political development text remains under the profile's origins control.
- The 390 × 844 map now has 660 CSS pixels of height, up from 626. The mobile date ruler, legend, controls and partial sheet take less space. A distinct early palette, fine contrast edging and offset labels help reveal small reconstructed regions. The selection uses the same source polygons.
- Search now isolates typing from the atlas, shares normalized keys and builds directory choices only when needed. A keyboard search can open an indicator. Immediate Back no longer leaves the old input active. Modern comparison links preserve the explicit reference selection and map divider positions follow the URL.
- Search metadata, image pairs and historical comparison pages load on demand. A comparison requests its two political packs while loading the interface and shares in-flight requests. A modern or early map reuses the same unit table as search. The original release's 461,232-byte entry script is now 355,638 bytes before transport compression.
- All 1,672 files under public match the archived release contents. Source records, geometry, imagery, statistical observations, uncertainty and usage terms are unchanged. See [Phase 10 scope and limitations](FINAL_REPORT.md) and [source registry](../../SOURCES.md).

## Review scope

The text change is presentational. The disclosure is applied at a complete sentence boundary on 88 of 95 discovery descriptions, 83 of 84 subject notes, 24 of 81 introductions and 28 of 81 legacy passages. Imagery, other shorter text, captions, measurement dates, gaps and evidence types remain available. Links in long-form subject notes are accessible while folded.

[Original coverage](../data/COVERAGE10.md) and [rights](../../SOURCES.md) still apply. All 203 requests in [the checked link set](evidence/polish/links.txt) returned HTTP 200 after redirects. That set includes the reference manifest, discovery source URLs, literal external TSX links and country naming guides. It does not exhaust every remote museum, image or series URL. Hash comparisons and local stylesheet checks are in [inputs.txt](evidence/polish/inputs.txt).

The production build, typecheck, lint, data coverage and asset audits passed. [Focused WebKit checks](evidence/polish/webkit.txt) passed at 1440, 820 and 390 pixels, covering ancient selections, keyboard and touch input, search, layer switching, comparison divider and navigation. These are emulated viewports. Firefox was not verified in this pass. Manual assistive technology and real-device verification remain open.

## Matched mobile measurements

[Raw measurements](evidence/polish/mobile.txt) from [the comparison script](scripts/polish-metrics.mjs) use two local production previews. Port 4291 served the unchanged Phase 10 build, 4292 the updated build. Values below are medians from five fresh contexts per build in interleaved order. Touch-emulated Chromium at 390 × 844, reduced motion, shared hardware. Times include browser automation and polling. The small samples do not predict real phone performance or wide-area network latency.

Measurement | Phase 10 | Final polish
--- | ---: | ---:
First contentful paint (ms) | 368 | 272
Initial encoded subresources (bytes) | 774,328 | 760,751
Reported JS heap (bytes) | 5,065,911 | 3,168,679
Map height (CSS px) | 626 | 660
Compare click through second visible canvas (ms) | 1,482 | 722
Search shortcut to visible field (ms) | 69 | 133
Shortcut through first result for Ottoman Empire (ms) | 179 | 252
Second query for Mali Empire (ms) | 70 | 66

The search check runs after closing Compare. First result time is the median of paired, per-run opening and query times. Query and comparison checks include two animation frames after the target appears. Both builds loaded exactly two history packs for Compare and requested no history, visual or pair files on initial load. Reported heap excludes decoded images and native memory.

[An intermediate diagnostic](evidence/polish/diagnostic.txt) caught a 425 ms median wait for the field when its code loaded with the historical index. Keeping the field in the atlas lets it take focus and retain typing during the index download. A test explicitly delays that request.

The first shortcut search after Compare remains 73 ms slower than the original build. One baseline pass recorded fewer initial resource bytes than the others. The table uses all five samples per build. Repeat on a physical phone before drawing conclusions about latency on cellular connections.

A separate [direct search test](scripts/search-polish.mjs) opened search by touch from a fresh atlas in the same ten-run order. [Inside-browser timings](evidence/polish/direct.txt) show that opening still needs work. The median click-to-input-focus interval rose from 42 to 95 ms. Once typing began, median input-to-matching-DOM time fell from 88 to 32 ms for Ottoman Empire and from 18 to 9 ms for Mali Empire. This measures DOM availability, excluding final paint and the automation loop. These intervals should not be added to or compared directly with the shortcut test.

## Regression record

The [full Chromium run](evidence/polish/tests.txt) passed 90 tests on the first polished build. After the search field was separated from the index download, the [final targeted rerun](evidence/polish/recheck.txt) passed 17 affected checks, including the additional delayed-index regression. These runs overlap. The whole suite was not rerun after the search change. The earlier [slow-index test attempt](evidence/polish/recheck-diagnostic.txt) sent the shortcut before confirming the navigation was mounted. The revised test waits for that control, holds the index request, verifies keyboard focus, types and checks the first result after releasing the request.

See the [production build](evidence/polish/build.txt), [TypeScript](evidence/polish/typecheck.txt), [lint](evidence/polish/lint.txt), [coverage](evidence/polish/coverage.txt) and [screenshots](screenshots/polish/). The existing download packages are historical snapshots. Run the current local build with the commands in [README](../../README.md).


An earlier [WebKit diagnostic](evidence/polish/webkit-diagnostic.txt) saw the divider reset value immediately after Back during concurrent tests. The final browser check waits for the changed photo title, returns, verifies the original pair and requires the exact restored divider value of 51. All three widths passed. The check allows the browser time to render the restored route.

The current pass did not resolve the historical coverage gaps or distribution restrictions described in the Phase 10 report. CShapes and FAO-derived layers still restrict commercial use. No new data or asset rights were introduced.
