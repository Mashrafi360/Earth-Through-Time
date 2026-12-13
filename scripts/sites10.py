"""Join reviewed point anchors with separate site-period evidence."""

from pathlib import Path
import json


def read(p):
    return json.loads(Path(p).read_bytes())


def write(p, v):
    Path(p).write_text(json.dumps(v, ensure_ascii=False, separators=(",", ":")))


stops = {r["id"]: r for r in read("src/discover/stops.json")}
cities = read("public/library/cities.json")
names = read("src/library/cities.json")
scenes = read("src/compare/scenes.json")
sites = [
    ("terrace", "Persepolis", "persepolis", [-500], "Royal building under Darius I."),
    ("cisterns", "Petra", "petra", [1], "Trading centre during the Nabataean period."),
    (
        "spiral",
        "Samarra",
        "abbasid",
        [900],
        "Great Mosque site after the Abbasid court left.",
    ),
    (
        "bedrock",
        "Lalibela",
        "ethiopia",
        [1200, 1250],
        "Rock-hewn church complex. Individual construction dates are uncertain.",
    ),
    (
        "reef",
        "Nan Madol",
        "nan",
        [1250, 1350, 1450],
        "Ceremonial centre. The islets developed in stages.",
    ),
    (
        "bazaar",
        "Hampi",
        "hampi",
        [1400, 1500, 1550],
        "Vijayanagara capital landscape. Monuments date to different reigns.",
    ),
    (
        "brick",
        "Khalifatabad",
        "bagerhat",
        [1450],
        "Bagerhat mosque complex, founded in the 15th century.",
    ),
    (
        "marble",
        "Agra",
        "mughal",
        [1650, 1700, 1800],
        "Taj Mahal site on the bank of the Yamuna.",
    ),
]
for stop, name, entity, dates, note in sites:
    s = stops[stop]
    key = "site-" + entity
    cities[key] = [
        dict(
            name=name,
            year=y,
            point=s["point"],
            source="site",
            raw=s["location"],
            credit=s["relatedSource"],
            locator=s["ref"],
            entity=entity,
            capital=False,
            note=note
            + " Period example at an approximate site pin. This is not a dated survey.",
        )
        for y in dates
    ]
    names = [r for r in names if r[0] != key] + [[key, name, dates, False]]
    scenes[key] = [s["art"]]
write("public/library/cities.json", cities)
write("src/library/cities.json", names)
write("src/compare/scenes.json", scenes)
