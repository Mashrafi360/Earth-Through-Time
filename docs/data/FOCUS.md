# What the atlas keeps, and why

In December 2026 the atlas was made smaller and easier to explore. It keeps the history that shaped much of the world and drops what mainly specialists follow. This page says how the choice was made, so it can be checked, argued with and changed.

## The rule

A society, event, picture or figure stays when at least one of these is true.

- It changed how large numbers of people lived, thought or were ruled.
- Its effects are still felt today.
- It is widely known and people will look for it.
- It is the clearest example of its region. Every inhabited continent keeps its own story.

It goes when it is a near-duplicate, when only specialists know it, or when the record here was too thin to tell anything.

"Little known" is a judgement about this atlas and its readers. It says nothing about how much a place or a people mattered to those who lived it.

## What changed

| Part | Before | Now |
|---|---:|---:|
| Map dates | 51 | 48 |
| Societies with a page | 81 | 74 |
| Turning points on the map | 0 | 108 |
| Guided tours of the map | 0 | 17 |
| Picture journeys | 25 | 13 |
| Pairs of stories | 16 | 0 |
| Pictures | 595 | 312, then 427 with the objects beside the globe |
| Places in the picture journeys | 95 | 68 |
| Then and now pairs | 25 | 15 |
| Measures | 51 | 25 |

Fourteen societies went and seven came in: Ancient Greece, Alexander's empire, the Qin dynasty, the Delhi Sultanate, the Spanish Empire, the British Empire and Napoleonic France. Rome now starts with its republic.

The full list of what was cut, with a reason for each society, is [research/focus.json](../../research/focus.json). `node scripts/focus.mjs --check` fails if anything on that list comes back by accident. Everything cut is still in the Git history before this change.

## The maps before 1886

Cliopatria lists up to 133 polities for one date. A map with all of them is hard to read. Each map now keeps the largest polities, those with a page here and those a reader is likely to know, never more than 47 on a date. The list of places in Map tools says how many the source lists in full.

Nothing was redrawn. Every outline that stays is the source's own, on the source's own date.

## Turning points

`research/moments.txt` holds one line for each event: date, title, place, position, related societies, sources, what happened, why it matters, a picture and whether it is an aside. The longer text of its page is in `research/reading/events.txt`. `node scripts/moments.mjs` checks the lines and writes the three files the app reads.

- A date is as exact as the sources allow: `1453-05-29`, `1347-10` or `1206`. 66 events have a day and 12 a month. Where sources differ or give only a year, it stays a year. Days before 15 October 1582 are Julian, and the event says so.
- `aside` in the last column means that playing history passes the event by, because its map has bigger ones. It is still in every list. No map tells more than four.
- `~` before a year means about. The page then says "about".
- Each event opens on the closest map date. The page names that date, because the map can be years away from the event.
- The position marks the place named, not the reach of the event.
- Each event names at least one source. Facts were checked through search results, because this workspace could not open most reference sites.

`research/tours.txt` lists the tours. A tour is only an order of events, with no text of its own beyond one line.

- 55 events have a picture. The others show a small dotted map with the place marked, drawn by `scripts/dots.mjs` from the modern coasts. A picture is only used when its record names the person, place or event.

To add an event, add a line, run the script, then `npm run coverage`.
