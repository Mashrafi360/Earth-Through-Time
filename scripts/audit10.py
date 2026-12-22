"""Compare the original project archive to the live tree, without extrapolating coverage."""

from pathlib import Path
import json, sys, zipfile, collections, gzip
from collections import Counter

old = zipfile.ZipFile(sys.argv[1])


def read(p, before=False):
    return json.loads(old.read(p) if before else Path(p).read_bytes())


def tally(before):
    r = lambda p: read(p, before)
    profiles = r("src/library/profiles.json")
    library = {p["id"]: r("public/library/" + p["id"] + ".json") for p in profiles}
    art = r("research/visuals.json")
    sites = r("public/library/cities.json")
    themes = r("research/study-coverage.json")
    selections = r("src/library/maps.json")
    epochs = [
        int(a["id"].split("-", 1)[1]) for a in selections if a["id"] != "modern"
    ] + [a["year"] for a in r("src/data/manifest.json")]
    stories = r("research/discovery.json")
    links = Counter(a["entity"] for a in art)
    metrics = r("src/studies/metrics.json")
    records = {}
    for k, v in library.items():
        records[k] = {
            "name": v["name"],
            "region": v["region"],
            "era": v["era"],
            "years": [x or "Modern" for x, _ in v["maps"]],
            "milestones": len(v["events"]),
            "visuals": links[k],
            "sources": len(v["sources"]),
            "categories": [
                x["category"]
                for x in themes[k]
                if x["notes"] or x["existing"] or x["series"]
            ],
        }
    return dict(
        totals={
            "Dated maps": len(epochs),
            "Between 200 and 1816": sum(200 < y < 1816 for y in epochs),
            "Profiles": len(profiles),
            "With a map association": sum(bool(x["maps"]) for x in profiles),
            "With an archive work": sum(links[p["id"]] > 0 for p in profiles),
            "Profile milestone entries": sum(a["milestones"] for a in records.values()),
            "Study notes": len(
                [
                    l
                    for l in (
                        old.read("research/readings.txt").decode()
                        if before
                        else Path("research/readings.txt").read_text()
                    ).splitlines()
                    if l
                ]
            ),
            "Relationships": len(r("research/relationships.json")),
            "Cities and sites": len(sites),
            "With historical observations": sum(
                any(a["year"] for a in obs) for obs in sites.values()
            ),
            "Place records": sum(map(len, sites.values())),
            "Indicators": len(metrics),
            "Values": sum(m["count"] for m in metrics),
            "Art records": len(art),
            "Image comparisons": len(r("research/pairs.json")),
            "Discoveries including projects": len(stories["records"]),
            "Engineering projects": sum(
                bool(s.get("scale")) for s in stories["records"]
            ),
            "Journeys": len(stories["journeys"]),
            "Connections": len(stories["stories"]),
        },
        era=Counter(p["era"] for p in profiles),
        region=Counter(p["region"] for p in profiles),
        art=Counter(a["region"] for a in art),
        category=Counter(i for a in records.values() for i in a["categories"]),
        dates=sorted(epochs),
        byProfile=records,
    )


before = tally(True)
after = tally(False)
types = Counter()
areas = collections.defaultdict(set)
dates = {}
sources = read("research/clio.json")["records"]
features = collections.defaultdict(list)
for p in read("src/library/maps.json"):
    if p["source"] != "clio":
        continue
    y = int(p["id"][5:])
    d = read("src/library/profiles.json")
    rows = json.loads(gzip.decompress(Path("public/maps/" + p["file"]).read_bytes()))[
        "rows"
    ]
    dates[y] = Counter(a["type"] for a in rows)
    for a in rows:
        r = sources[a["key"]]
        assert (
            r["Name"] == a["label"]
            and r["FromYear"] <= y <= r["ToYear"]
            and r["Type"] == "POLITY"
            and a["uncertain"]
        )
        types[a["type"]] += 1
        features[a["label"]].append(y)
        areas[a["region"]].add(a["label"])
assert len(dates) == 29 and all(v["Political estimate"] > 0 for v in dates.values())


def civil(y):
    return str(-y) + " BCE" if y < 0 else str(y)


out = [
    "# Historical evidence · Phase 9 to 10",
    "Generated with scripts/audit10.py against the full Phase 9 ZIP. CE unless marked. Counts indicate documented examples. A map association can be a group, cultural area or selected territory. It does not certify sovereign control. A region or era is an editorial grouping, and a profile can span several.",
    "",
]


def table(label, cols, rows):
    out.extend(["## " + label, "", " | ".join(cols), " | ".join(["---"] * len(cols))])
    out.extend(" | ".join(map(str, x)) for x in rows)
    out.append("")


for k, label in [
    ("totals", "Inventory"),
    ("era", "Profiles by period"),
    ("region", "Profiles by region"),
    ("art", "Archive by region"),
    ("category", "Profiles with a recorded topic, note or metric by category ID"),
]:
    table(
        label,
        ["Measure", "Phase 9", "Phase 10"],
        [
            (i, before[k].get(i, 0), after[k].get(i, 0))
            for i in dict.fromkeys([*before[k], *after[k]])
        ],
    )
out.append(
    "See PROJECT_VISION.md for the fifteen category names. Subject links include the existing political, city or milestone slots. Detailed notes and series can be checked separately in research/study-coverage.json. No completeness score is inferred.\n"
)
for k, v in [("Phase 9", before), ("Phase 10", after)]:
    out.append("**" + k + " dates** " + ", ".join(map(civil, v["dates"])) + ".\n")
table(
    "New selections · zero in Phase 9 at these dates",
    ["Year", *types],
    [(civil(k), *[v[t] for t in types]) for k, v in sorted(dates.items())],
)
table(
    "Named areas · all additions from Cliopatria",
    ["Editorial region", "Survey label", "New observations"],
    [
        (region, k, ", ".join(map(civil, features[k])))
        for region in sorted(areas)
        for k in sorted(areas[region])
    ],
)
table(
    "Profile evidence · old → new",
    ["Profile", "Region", "Period", "Maps", "Art", "Milestones"],
    [
        (
            v["name"],
            v["region"],
            v["era"],
            *[
                str(
                    before["byProfile"].get(k, {}).get(field, 0)
                    if field != "years"
                    else len(before["byProfile"].get(k, {}).get(field, []))
                )
                + " → "
                + str(v[field] if field != "years" else len(v[field]))
                for field in ["years", "visuals", "milestones"]
            ],
        )
        for k, v in after["byProfile"].items()
    ],
)
Path("docs/data/COVERAGE10.md").write_text("\n".join(out))
Path("research/audit10.json").write_text(
    json.dumps(
        dict(before=before, after=after, classes=types, dates=dates, byLabel=features),
        ensure_ascii=False,
        indent=1,
    )
)
print(types, len(features), len(sources))
print(after["totals"])
