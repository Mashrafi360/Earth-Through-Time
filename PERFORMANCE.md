For the subsequent final polish pass, see [matched mobile measurements](POLISH.md#matched-mobile-measurements). The earlier comparisons below use a different sample and method.

# Phase 10 · matched production runs

Chromium 156, local Vite preview, fresh browser contexts at 1440 × 900 and touch-emulated 390 × 844. Each value is the mean of **two** runs rounded to the nearest integer. Milliseconds unless marked. Phase 9 was built from the unmodified full archive using the same dependencies. See scripts/measure10.sh, evidence/timing-9.txt, evidence/timing-10.txt and evidence/queries10.txt. Runs followed 9, 10, 10, 9 for atlas and comparison. Each search round visited 9 then 10. These are small samples on shared hardware. Device memory, WAN latency, tail latency and sustained frame rate were not measured.

Measurement | Desktop 9 | Desktop 10 | Phone 9 | Phone 10
--- | ---: | ---: | ---: | ---:
First contentful paint | 340 | 232 | 162 | 236
Initial encoded resources (bytes) | 874,575 | 885,502 | 752,396 | 774,328
Reported JS heap (bytes) | 3,900,827 | 5,111,608 | 3,609,536 | 5,085,638
Modern political canvas | 827 | 571 | 545 | 212
Atlas pan | 134 | 206 | 92 | 50
Atlas zoom | 129 | 104 | 108 | 81
Ottoman heading | 332 | 219 | 440 | 181
Ottoman heading through first artwork | 644 | 616 | 658 | 552
Archive gallery | 953 | 996 | 903 | 1,006
Image viewer | 265 | 242 | 108 | 97
Ottoman search | 98 | 72 | 74 | 100
Mali search | 30 | 45 | 36 | 41
Discovery hero | 906 | 682 | 682 | 669
Two map panes | 1,062 | 1,007 | 702 | 970
Linked zoom | 112 | 92 | 106 | 149
Linked pan | 93 | 92 | 76 | 90
Photo pair | 338 | 141 | 143 | 109
Image divider key step | 72 | 50 | 58 | 66
Empire play from 1886 through 1914 | 4,793 | 4,840 | 4,779 | 4,767

Each map and comparison timing includes two frame callbacks after the scripted action. The canvas check waits for element visibility. Search starts at field fill and ends when a matching text result appears. Gallery work depends on how many thumbnails enter the viewport. The playback measurement includes the deliberate timer. Desktop and phone loaded zero archive and comparison resources on opening the atlas, and two historical packs on the comparison route.

**Regression review.** Entry JS rose from 391,477 to 461,232 uncompressed bytes, including more early map IDs, search records and profile summaries. The additional decoded catalogue and normalized search keys cost memory. Heap sampling also depends on garbage collection. Desktop initial payload grew 10,927 encoded bytes. One baseline phone sample omitted a 22,010-byte resource at the measurement boundary. Comparison modules rose from 58,399 to 73,180 bytes uncompressed. Both phone comparison openings took longer (681 and 722 ms to 980 and 959 ms), even though the pack count held steady. First mobile search also slowed. Variation is high, including one 220 ms linked zoom. Larger indexes and chunk evaluation are plausible contributors, with no isolated causal measurement.

The dated join and repeated-query caches avoid repeated lookups. The 29 new gzip geometry files total 748,158 bytes and stay on demand. The archive remains a separate module. No universal speedup is claimed. Before a public rollout, profile CPU and retained heap on physical phones, split nonessential directory metadata if supported by traces, and repeat cold and warm runs on a fixed device. Preserve exact-date handling and test the same linked zoom and search interactions.

# Phase 3 measurements • 12 December 2026 UTC

One local production sample per viewport per engine. Raw records in evidence/chromium.txt and evidence/webkit.txt. For reproduction use the full project, build it, run the Vite production preview on 4176, then run `node scripts/performance.mjs 4176`. Use --webkit with Playwright WebKit installed. This run used the system Chromium binary, plus a Playwright WebKit build with supporting libraries supplied via a local library path and its host preflight skipped. Both completed map, search, Ottoman profile, return and dated marker smoke checks without page errors. The full Playwright suite uses Chromium. Firefox 162.0 crashed during page creation after read-only uid_map errors. See evidence/firefox-attempt.txt.

| Engine and viewport | Initial bytes | First contentful paint | Modern map | Pan | 1914 | Search | Profile |
|---|---:|---:|---:|---:|---:|---:|---:|
| Chromium 156 • 1440×900 | 860,594 | 132 | 567 | 149 | 334 | 100 | 253 |
| Chromium 156 • 390×844 | 749,420 | 316 | 196 | 50 | 134 | 91 | 151 |
| WebKit 27.2 • 1440×900 | 860,262 | 46 | 1,608 | 299 | 651 | 477 | 607 |
| WebKit 27.2 • 390×844 | 749,088 | 41 | 341 | 129 | 260 | 288 | 353 |

All time columns in milliseconds. Each fresh page starts on physical geography. The initial measurement sums resource timing encoded body sizes at network idle, excluding the main document and headers. No geometry packs, profile payloads, library imagery or detailed city table fetched initially. Static search indexes are in the app bundle. Relative to the recorded Phase 2 Chromium baseline of 844,997 and 733,823 bytes, the cost rose 15,597 bytes on each viewport (about 1.8% and 2.1%). Phase 2 first paint was 200 and 176 ms. The phone measurement is slower this time. These are different sessions with noisy timing. No causal speed claim.

Actions include automation, response waits where applicable and two animation frames. Modern waits for the canvas, pan sends ArrowRight, 1914 waits for the badge, search fills Ottoman and waits for results, and profile waits for its heading. Profile load excludes waiting for image decode. These are interaction samples, not benchmarks of isolated drawing, network throughput or sustained frame rates. Desktop WebKit's modern map is a profiling priority. Repeat before optimizing and check real hardware. The camera and layers remain viable at the measured scale.

The phone-sized Chromium page reported a JS heap of 3,370,006 bytes initially and 27,912,712 after the map, reader and city interactions. Desktop went from 3,414,307 to 27,458,314. These browser estimates include live allocations and garbage awaiting collection. They exclude process, GPU and decoded-raster memory. No physical phone memory measurements were available. The second viewport emulates touch on a desktop runner.

The local bundle contains 353.35 kB JS (104.66 kB gzip) and 22.77 kB CSS (6.38 kB gzip) per Vite. Regional compressed packs range from 36,715 to 40,368 bytes. The Natural Earth pack is 791,449 bytes. GW packs remain 342,716–390,528 bytes. Preserve progressive relief, path reuse, three cached snapshots, ten cached library payloads and selective labels. Geometry splitting or tiles should follow instrumented larger workloads.

## Phase 4 • local production samples, 12 December 2026

Measured against the build before the final caption-class rename. That fix scoped profile CSS and did not change the map or data logic. See evidence/phase4-chromium.txt and evidence/phase4-webkit.txt. Use the same host and commands as above and `node scripts/performance4.mjs chromium` or `node scripts/performance4.mjs webkit` with the server on port 4176. The second script starts a new session and times the World click through visible trend and a catalog result click through visible SVG, then checks the expanded table and map return. Automated action waits are included. WebKit ran with the same local dependencies and host preflight exception as Phase 3. A separate Firefox 162 attempt crashed at page creation (evidence/phase4-firefox.txt).

| Browser / width | Initial bytes | First paint ms | Modern ms | Pan ms | 1914 ms | Search ms | Profile ms | World ms | Series ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Chromium 1440 | 861,924 | 200 | 722 | 157 | 355 | 108 | 253 | 805 | 251 |
| Chromium 390 | 751,196 | 208 | 472 | 66 | 160 | 139 | 124 | 513 | 168 |
| WebKit 1440 | 862,033 | 236 | 1465 | 343 | 769 | 515 | 516 | 1009 | 632 |
| WebKit 390 | 750,859 | 57 | 440 | 120 | 261 | 327 | 320 | 492 | 275 |

Relative to the Phase 3 samples, initial Chromium resource bodies rose 1,330 bytes desktop and 1,776 bytes mobile. The phone-sized JS heap estimate was 3,820,381 bytes initially and 25,730,884 after the legacy map-reader flow. Phone first paint changed from 316 to 208 ms but modern layer activation rose from 196 to 472 ms and the 1914 action from 134 to 160 ms. Test environment timings vary. No general speedup established. The canvas skips redraws when the projected view, markers, names and selection have not changed. The initial atlas does not load the statistical packs. The World/indicator module includes about 425 KiB of aggregate JSON before transfer compression, shared across its views. A more granular split and repeatable cold-map profiling remain opportunities. The 49 compressed indicator packs total 3,518,854 bytes on disk and load individually. No physical-device or process-memory claim.

## Phase 5 · 12 December 2026

One local sample per viewport, Chromium 156.0.8078.79. Rebuilt the Phase 4 archive separately, using the same Node installation and Vite preview. Run `node scripts/performance5.mjs chromium 4184 4` against that build, then `node scripts/performance5.mjs chromium 4185 5` against this one. See evidence/phase5-baseline.txt and evidence/phase5-chromium.txt. These runs have a different historical target than the older performance script. No remote network, real handset, sustained FPS or power measurements. Device memory is not JS heap.

| Action | Phase 4 desktop | Phase 5 desktop | Phase 4 phone | Phase 5 phone |
|---|---:|---:|---:|---:|
| Initial encoded body bytes | 862364 | 867012 | 751190 | 755838 |
| First contentful paint, ms | 296 | 280 | 204 | 180 |
| Cold modern boundaries, ms | 592 | 688 | 186 | 289 |
| Political zoom, ms | 104 | 100 | 61 | 99 |
| Political pan, ms | 115 | 114 | 89 | 86 |
| 2010 political load, ms | 335 | 253 | 117 | 131 |
| Political playback 2010 to 2019 at 4×, ms | 1098 | 1261 | 925 | 972 |
| First Ottoman result, ms | 90 | 97 | 68 | 108 |
| Initial JS heap bytes | 3572421 | 3830599 | 3364132 | 3475069 |

The initial resource total excludes document and headers. No map geometry, layer or series pack was requested at startup. The extra 4,648 bytes include controls and date metadata. The timed operations include automation and two animation frames after the action or wait target. Playback includes the intentional 800 ms interval. Slower cold modern map and search samples despite constant-time key lookup and a small repeated-query cache. No general speedup established. Measure repeated trials and profile parsing and rendering before changing the renderer.

| Phase 5 action, ms | 1440 × 900 | 390 × 844 |
|---|---:|---:|
| Open population after political maps | 502 | 860 |
| Population zoom / pan | 134 / 118 | 101 / 119 |
| Population playback 2019 to 2020 at 4× | 1101 | 942 |
| Switch to economy | 152 | 155 |
| Major roads / pan | 345 / 215 | 247 / 77 |
| Energy | 224 | 155 |
| Generation points / pan | 156 / 97 | 98 / 50 |
| Events menu to date choices | 110 | 54 |

The population step loads the lazy module and series, using a warm modern outline. Times start at clicking the layer choice, excluding opening the chooser. Heap after all Phase 5 actions reached 39.1 MB and 32.3 MB. Phase 4 ended after search, so the endpoint heaps are not directly comparable. Six new packs total 1,037,691 bytes compressed. Only one selected pack is needed at a time in addition to applicable administrative data and any requested city overlay.

WebKit 27.2 smoke measurements in evidence/phase5-webkit.txt completed at both viewport sizes. Desktop and phone modern-map actions took 920 and 407 ms, population 924 and 879 ms, and displayed population steps 1045 and 1155 ms. No heap API was available there. The Firefox attempt failed at newPage. Samples precede the final CSS adjustment to tablet fit and mobile menu stacking.

## Phase 6 · 12 December 2026

The Phase 5 ZIP was rebuilt separately and served on port 4187. The Phase 6 production preview used 4186. Reproduce with `node scripts/performance6.mjs chromium 4187 5`, `node scripts/performance6.mjs chromium 4186 6` and `node scripts/performance6.mjs webkit 4186 6` from the current project. The test used system Chromium 156.0.8078.79 and Playwright WebKit 27.2 with a local library path and host preflight skipped. Raw samples are in evidence/phase6-baseline.txt, phase6-chromium.txt and phase6-webkit.txt. The earlier uncompressed run remains separate in phase6-before-compression.txt. Firefox 162.0 crashed on page creation before testing the application. See phase6-firefox.txt.

One local sample per engine, version and viewport. Desktop is 1440 × 900. Phone is a touch-enabled 390 × 844 browser viewport. Times in milliseconds include automation overhead and two animation frames after the action. The political action waits for a canvas to appear. Profile text waits for the heading, and the next measurement waits for the first profile picture to decode. The archive action runs after returning to the map and reloading it in the same context, so browser caches may be warm. It waits for the first gallery image. The viewer action opens the second item. Each engine reported zero initial /visual/ resources. Initial bytes sum encoded resource bodies excluding the document and transport overhead. The JS heap sample excludes native decoded image and graphics memory.

| Measurement | Chromium 5 desktop | Chromium 6 desktop | Chromium 5 phone | Chromium 6 phone | WebKit 6 desktop | WebKit 6 phone |
|---|---:|---:|---:|---:|---:|---:|
| Initial resource bytes | 867,068 | 867,458 | 755,894 | 756,284 | 867,122 | 755,948 |
| First contentful paint | 228 | 188 | 180 | 160 | 81 | 41 |
| Initial JS heap bytes | 3,498,886 | 3,676,339 | 3,559,366 | 3,616,636 | — | — |
| Political canvas | 342 | 392 | 196 | 202 | 1,316 | 429 |
| Pan | 117 | 126 | 50 | 65 | 250 | 129 |
| Zoom | 96 | 87 | 66 | 107 | 176 | 187 |
| Ottoman profile heading | 224 | 450 | 100 | 218 | 472 | 178 |
| Additional time to hero | — | 183 | — | 389 | 446 | 370 |
| Gallery | — | 920 | — | 917 | 1,334 | 955 |
| Viewer | — | 429 | — | 96 | 589 | 182 |
| Gallery visual requests | — | 19 | — | 16 | 19 | 12 |
| Gallery resource bytes | — | 538,361 | — | 491,447 | 157,509 | 157,509 |

Phase 6 added 390 initial resource bytes at both Chromium sizes. The heading appeared later, with a further wait for its image. Pan and phone zoom took longer in these samples. The earlier paint times and different cached body counts cannot establish general improvements or regressions from a single run. Gallery bytes depend on timing, cache reuse, lazy-load thresholds and engine accounting. The compressed index itself is 54,105 bytes, down from 305,132. Physical device speed, native memory use and cold wide-area network behavior remain unmeasured.

## Phase 7 · comparison and matched atlas tests

12 December 2026. Playwright with local Vite previews on the same Linux host. Widths 1440 × 900 and 390 × 844 with touch enabled on the phone viewport. Network, hardware and software rasterization on this machine are not representative of a physical phone. Baseline source, public assets and lockfile in the Phase 6 rebuild matched the previous full ZIP. No Phase 6 comparison route exists.

### Existing views

[Chromium 156 samples](evidence/phase7-atlas.txt) from three runs per edition in order 6, 7, 7, 6, 6, 7. Values are medians. Use `node scripts/performance6.mjs chromium 4196 6` and `node scripts/performance6.mjs chromium 4188 7` with both builds served. Body bytes are encoded resources visible through the performance API after initial idle, excluding the document and protocol overhead. Timed actions include automation, locator waits and two animation frames. Profile art combines heading and subsequent decode time within each trial. The earlier single samples remain in evidence/phase6-chromium.txt.

| Metric | Desktop 6 | Desktop 7 | Phone 6 | Phone 7 |
|---|---:|---:|---:|---:|
| Initial resource bytes | 867458 | 868132 | 756284 | 756958 |
| First contentful paint, ms | 264 | 316 | 280 | 292 |
| Political via locator, ms | 603 | 982 | 254 | 282 |
| Pan, ms | 197 | 165 | 68 | 82 |
| Zoom, ms | 128 | 128 | 116 | 119 |
| Ottoman heading, ms | 427 | 468 | 263 | 267 |
| Ottoman first art, ms | 701 | 736 | 601 | 533 |
| First gallery plate, ms | 1057 | 694 | 1343 | 942 |
| Viewer, ms | 305 | 302 | 193 | 146 |

The median initial cost grew by 674 bytes at both sizes. The new comparison chunk and pair files had zero initial requests. The compact political canvas skips up to 380 CSS pixels of unused backing width per pane. The phone profile reached its first decoded image sooner in this sample. Desktop heading and map readiness warrant further measurements. Variation was substantial even within the same build.

To investigate the high desktop political timing separately, [six additional runs per build](evidence/phase7-map.txt) measured in-page time from pressing the political control to canvas insertion followed by two frames. Run `node scripts/map-timing7.mjs` against the same ports. Medians were 304 ms in Phase 6 and 290 ms in Phase 7. The slower end-to-end locator result did not recur in this narrower check. These measure different intervals. Neither demonstrates a consistent renderer speedup or a definitive regression. Keep both when testing later changes.

### New controls

Run `node scripts/performance7.mjs chromium` or substitute webkit on a host with that browser installed. Single samples in milliseconds. The starting maps fetched two different editions. The suite also verifies one history fetch for identical editions. Image time includes opening the tab and decoding both Shanghai images. Slider time measures one keyboard step. The playback figure includes two deliberate 2300 ms intervals through 1914. It measures stamp arrival after playback starts. These do not quantify sustained frame rate. Timings were collected before a final copy edit to the Places view.

| Engine / width | Open Maps | Linked zoom | Linked pan | Open photos | Slider | Playback |
|---|---:|---:|---:|---:|---:|---:|
| Chromium 156 / 1440 | 1558 | 261 | 150 | 134 | 79 | 4764 |
| Chromium 156 / 390 | 1180 | 83 | 130 | 115 | 67 | 4782 |
| WebKit 27.2 / 1440 | 1754 | 225 | 307 | 276 | 87 | 4888 |
| WebKit 27.2 / 390 | 1232 | 177 | 157 | 170 | 52 | 4858 |

[Chromium](evidence/phase7-chromium.txt) · [WebKit](evidence/phase7-webkit.txt) · [Touch actions](evidence/phase7-gestures.txt) · [Firefox startup failure](evidence/phase7-firefox.txt). Both smoke runs checked camera equality, keyboard divider position, absence of script errors and arrival at 1914. Firefox 162 crashed on page creation. No Firefox app results. JS heap estimates in the Chromium log exclude graphics and cannot stand in for process or device memory.

## Phase 8 measurements

Single local production samples in emulated viewports. See evidence/phase8-atlas.txt, phase8-chromium.txt and phase8-webkit.txt. The capture script times navigation through first image decode and two frames, including a 60 ms settle. Subsequent stops reuse the loaded catalogue. Measurements preceded the final credit reset and suggestion filter. No new runtime assets were requested by the atlas for Discover.

| Chromium viewport | Initial encoded resource bytes | Discover ms | Journey | Connection | Projects | Padma | Surprise |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1440×900 | 869031 | 789 | 139 | 141 | 144 | 119 | 241 |
| 820×1024 | 869031 | 562 | 137 | 153 | 148 | 182 | 211 |
| 390×844 | 757857 | 567 | 138 | 133 | 135 | 136 | 236 |

WebKit first entry took 2904 ms at 1440 and 997 ms at 390. Chromium at 1280 took 1254 ms and at 360 took 661 ms. Session order, image selection and host load affect timings. Width changes do not simulate mobile hardware.

Desktop and phone initial bytes each grew by 899 since Phase 7. Chromium first contentful paint measured 712 and 288 ms, political activation 979 and 722 ms, pan 190 and 137 ms and zoom 69 and 144 ms. Profile text took 672 and 277 ms, then art another 582 and 457 ms. Totals of 1254 and 734 ms exceed prior medians of 736 and 533 ms. Parallel module loading has not demonstrated a speedup. Repeat across identical environments before attributing the cause.

## Phase 9 · measurement protocol

The closest baseline is a fresh build of the full Phase 8 archive in a separate scratch directory with the identical lockfile and Vite installation. Serve Phase 8 on localhost port 4193 and Phase 9 on 4190. Run `node scripts/find9.mjs`, then `node scripts/performance6.mjs chromium 4193 8` and `node scripts/performance7.mjs chromium 4193`, repeating both with 4190 and version 9. Chromium viewport emulation uses 1440×900 and 390×844. These runs measure local interaction latency including browser automation and frame waits, without remote network or real phone hardware. Search measures input through a visible Ottoman Empire match and then a warm Mali Empire match. Discover ends when the first hero decodes. The profile benchmark opens the Ottoman account, waits for its title, then decodes the hero. Pair timing includes two data loads. Playback includes both intentional 2.3-second stop intervals.

The capture smoke test loads a different sequence and includes automatic waits. Its direct Great Zimbabwe image readiness, 860 ms desktop and 841 ms phone, is distinct from text rendering. The captured Srivijaya searches took 111 and 66 ms. The 820 px run took 68 ms for search, 428 ms for Discover and 834 ms to the Great Zimbabwe image. The smoke flow includes 60 ms of deliberate settling for Discover. Do not equate cold download performance with these figures.

The catalog stays out of the initial atlas request path. First-gallery cost increases with the larger compressed manifest and browser-dependent thumbnail visibility. Delayed image requests can also change how many bytes the browser records before a given measurement. Separate loader, decoded-image and interaction timings are retained. Comparison with the previous published timings alone would mix different host loads. See the paired figures in REVIEW_REPORT.md and raw data under evidence/phase9-*.
