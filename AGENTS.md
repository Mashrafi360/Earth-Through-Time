# Earth Through Time • working rules

Read this with [PROJECT_VISION.md](PROJECT_VISION.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [DATA_ARCHITECTURE.md](DATA_ARCHITECTURE.md), [SOURCES.md](SOURCES.md) and [ROADMAP.md](ROADMAP.md). Later instructions from the user take precedence. Data guides are in [docs/data](docs/data). Reports and rules from phases 1 to 10 are in [docs/history](docs/history). Keep them as a record and do not follow their interface instructions.

## Never

- Never invent a fact, figure, source, picture or border. If the evidence is missing, say so on screen.
- Never draw a border between two survey dates or move one to another date. Show the date on the map, even when someone asked for a different one.
- Never use a modern country in place of a historical one, or carry a selection to another polity because its name or position is close.
- Never show a missing value as zero, and never fill a gap in a series.
- Never infer a trade route from trade figures, or a local pattern from a national total.
- Never let a later photograph stand for how a place looked earlier. Keep the date of the subject, the object and the photograph apart.

## Always

- Give each fact a source, a date or period, and its uncertainty. Label estimates, reconstructions and disputes.
- Keep published figures as they were printed, with their unit, geography and edition.
- Keep stable IDs separate from names and shapes. A map unit alone is not a society.
- Keep every credit and licence notice. CShapes borders and anything made from them are CC BY-NC-SA 4.0 and noncommercial.
- Say that relief, coasts and rivers are modern.
- Treat colour on historical maps as paint. It tells neighbours apart and means nothing else.
- Cover regions fairly and describe people beyond rulers.

## Building

- One planet, moved by the director. Scenes never make their own globe.
- Keep large geometry, series and pictures out of the first download.
- Generate derived files with a script that has a `--check` mode, and add it to `npm run coverage`.
- Only show controls that work. Handle loading, empty, failed and offline states.
- Support keyboard, touch, reduced motion, narrow screens and missing WebGL. No sound that starts by itself.
- Prefer small changes and existing parts. Avoid new libraries.
- Keep files private to their scene unless two scenes need them.

## Before calling it done

```sh
npm run typecheck && npm run lint && npm run coverage && npm run build && npm test
```

Look at the changed pages on a desktop, a tablet and a phone. Report what was checked and what was not. Update the roadmap and the sources when they change.
