"""Add reviewed profiles and dated Pleiades settlements from a local download directory."""

import hashlib
import json
import sys
from pathlib import Path


def read(f):
    return json.loads(Path(f).read_bytes())


def write(f, a):
    Path(f).write_text(json.dumps(a, ensure_ascii=False, separators=(",", ":")))


def date(x):
    return {"year": int(x), "precision": "approximate"}


refs = read("research/references.json")
ps = read("src/library/profiles.json")
lines = Path("research/readings.txt").read_text().splitlines()
for generation in (9, 10):
    for line in (
        Path(f"research/phase{generation}-profiles.txt").read_text().splitlines()
    ):
        (
            k,
            name,
            alias,
            kind,
            region,
            era,
            start,
            end,
            extent,
            gov,
            places,
            url,
            overview,
            origin,
            dev,
            legacy,
            *tail,
        ) = line.split("|")
        key = f"p{generation}-" + k
        refs[key] = url
        s = {
            "id": k,
            "name": name,
            "aliases": [alias],
            "type": kind,
            "region": region,
            "era": era,
            "start": date(start),
            "end": date(end),
            "maps": [],
        }
        ps = [x for x in ps if x["id"] != k] + [s]
        events = [
            {
                "date": date(tail[i]),
                "title": tail[i + 1],
                "text": tail[i + 2],
                "refs": [key],
            }
            for i in range(0, len(tail) - 4, 3)
        ]
        p = dict(
            **s,
            overview=overview,
            extent=extent,
            government=gov,
            places=places,
            origins=origin,
            development=dev,
            legacy=legacy,
            reviewed="2026-12-13",
            events=events,
            refs=[key],
            sources={key: url},
            capitals=[],
            geography=[],
            links=[],
            names=[
                {"name": name, "refs": [key], "start": date(start), "end": date(end)}
            ],
        )
        write("public/library/" + k + ".json", p)
        lines = [l for l in lines if not l.startswith(k + "|")] + [
            "|".join([k, *tail[-4:], key])
        ]
write("src/library/profiles.json", ps)
write("research/references.json", refs)
Path("research/readings.txt").write_text("\n".join(lines) + "\n")
cities = read("public/library/cities.json")
index = read("src/library/cities.json")
anchors = {
    "Ostia",
    "Arretium",
    "Tibur",
    "Antium",
    "Bostra",
    "Mytilene",
    "Palmyra",
    "Miletus",
    "Tingi",
    "Pisae",
    "Anagnia",
    "Thessalonica",
    "Gabii",
    "Samosata",
    "Aricia",
    "Carthago",
    "Lanuvium",
    "Nomentum",
    "Velitrae",
    "Lilybaeum",
    "Praeneste",
    "Cora",
    "Asculum",
    "Tusculum",
    "Pelusium",
    "Ardea",
    "Smyrna",
    "Corinthus",
    "Massilia",
    "Lugdunum",
    "Zancle",
    "Peiraieus",
    "Sidon",
    "Tyrus",
    "Antiochia",
}
pins = {}
for f in sorted(Path(sys.argv[1]).glob("pl[0-9]*")):
    a = read(f)
    n = a["title"].split("/")[0].removeprefix("Col. ")
    if n == "Massalia":
        n = "Massilia"
    if n == "Zancle":
        n = "Messana"
    if (
        n not in anchors | {"Messana"}
        or "settlement" not in a["placeTypes"]
        or "3.0" not in a["rights"]
    ):
        continue
    if not any(
        t["timePeriod"] == "roman" and t["confidence"] == "confident"
        for l in a["locations"]
        for t in l["attestations"]
    ):
        continue
    k = "pl-" + str(a["id"])
    credit = ", ".join(
        dict.fromkeys(v["name"] for v in a["creators"] + a["contributors"])
    )
    url = "https://pleiades.stoa.org/places/" + str(a["id"])
    pins[f.name] = {
        "url": url + "/json",
        "sha256": hashlib.sha256(f.read_bytes()).hexdigest(),
    }
    cities[k] = [
        {
            "name": n,
            "year": 100,
            "raw": a["title"],
            "source": url,
            "point": a["reprPoint"],
            "country": "Roman period",
            "capital": False,
            "note": "Period evidence only. 100 CE is an illustrative viewing date. Gazetteer label · "
            + a["title"],
            "credit": credit,
        }
    ]
    index = [v for v in index if v[0] != k] + [[k, n, [100], False]]
if Path("research/pleiades9.json").exists():
    assert pins == read("research/pleiades9.json")
write("research/pleiades9.json", pins)
write("public/library/cities.json", cities)
write("src/library/cities.json", index)
print(len(ps), len(pins), len(cities))
