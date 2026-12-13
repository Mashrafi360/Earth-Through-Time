"""Compile editorial records and selected dated city observations. See LIBRARY.md."""

import sys, json, shutil, gzip, re, unicodedata, hashlib
from pathlib import Path
import shapefile

src = Path(sys.argv[1])
dest = Path("public/library")


def write(path, obj):
    Path(path).write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))


def table(file):
    for row in Path("research/" + file + ".txt").read_text().splitlines():
        yield row.split("|")


def date(value):
    return (
        dict(
            year=int(value.strip("~")),
            precision="approximate" if value.startswith("~") else "year",
        )
        if value
        else None
    )


refs = json.load(open("research/references.json"))
links = [
    dict(a=a, b=b, type=t, start=date(s), end=date(e), text=x, refs=r.split())
    for a, b, t, s, e, x, r in table("links")
]
write("research/relationships.json", links)
units = json.load(open("src/library/units.json"))
profiles = {}
assert (
    hashlib.sha256((src / "pop.zip").read_bytes()).hexdigest()
    == "9022c3be867be79c44bd6fc6ff4dcc210e85ffee13b033bf4d1d87d83c9ee6b4"
)
evidence = json.load(open("research/events.json"))
for (
    i,
    n,
    alt,
    t,
    reg,
    era,
    start,
    end,
    extent,
    gov,
    places,
    r,
    intro,
    origins,
    development,
    legacy,
    *ev,
) in table("profiles"):
    events = []
    for event in ev:
        y, title, text = event.split(":", 2)
        events.append(
            dict(
                date=date(y),
                title=title,
                text=text,
                refs=evidence[i][len(events)].split(),
            )
        )
    profiles[i] = dict(
        id=i,
        name=n,
        aliases=alt.split(";"),
        type=t,
        region=reg,
        era=era,
        start=date(start),
        end=date(end),
        extent=extent,
        government=gov,
        places=places,
        overview=intro,
        origins=origins,
        development=development,
        legacy=legacy,
        events=events,
        refs=r.split(),
        maps=[],
        links=[x for x in links if i in (x["a"], x["b"])],
        reviewed="2026-12-12",
        capitals=[],
    )
for i, obj in dict(
    egypt=544478, rome=251476, ottoman=449533, inca=309944, mughal=453350
).items():
    m = json.load(open(src / str(obj)))
    assert m["isPublicDomain"]
    image = {
        k: m[k]
        for k in [
            "title",
            "objectDate",
            "medium",
            "artistDisplayName",
            "creditLine",
            "objectURL",
            "primaryImageSmall",
        ]
    }
    image.update(
        file=str(obj) + ".jpg",
        license="CC0",
        kind="Museum image of artwork"
        if i in ("mughal", "ottoman")
        else "Museum photograph of artifact",
    )
    shutil.copy(src / image["file"], dest / image["file"])
    profiles[i]["image"] = image
modern = dict(
    TUR="turkey",
    RUS="russia",
    IND="india",
    PAK="pakistan",
    BGD="bangladesh",
    GHA="ghana",
    CHN="chinese",
    JPN="japan",
    AUS="australia",
    USA="usa",
    MEX="mexico",
)
for idx, (key, code, *_) in enumerate(units):
    if key == "modern" and code in modern:
        profiles[modern[code]]["maps"].append([0, 20000 + idx])
gw = {
    640: "ottoman turkey",
    365: "russian soviet russia",
    300: "dual",
    255: "german",
    710: "qing chinese",
    740: "japan",
    900: "australia",
    2: "usa",
    70: "mexico",
    750: "india",
    770: "pakistan",
    771: "bangladesh",
    452: "ghana",
}
cities = {}


def add(
    id,
    name,
    y,
    point,
    source,
    country="",
    entity=None,
    capital=True,
    raw="",
    note="",
    credit="",
):
    obs = dict(
        name=name,
        year=y,
        point=point,
        source=source,
        country=country,
        entity=entity,
        capital=capital,
        raw=raw or name,
        note=note,
        credit=credit,
    )
    cities.setdefault(id, []).append(obs)
    if entity and capital:
        profiles[entity]["capitals"].append(
            dict(year=y, city=id, name=name, source=source)
        )


def slug(n):
    return re.sub(
        "[^a-z0-9]+",
        "-",
        unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode().lower(),
    ).strip("-")


for file in sorted(Path("public/history").glob("gw*.bin")):
    pack = json.load(gzip.open(file))
    y = int(pack["date"][:4])
    for r in pack["rows"]:
        c = r["gwcode"]
        entity = None
        for i in gw.get(c, "").split():
            p = profiles[i]
            if p["start"]["year"] < y and (not p["end"] or y <= p["end"]["year"]):
                assert r["status"] == "independent"
                entity = i
                p["maps"].append([y, c])
        if not (
            entity
            or c
            in [200, 211, 220, 230, 235, 325, 350, 380, 390, 20, 160, 165, 135, 155]
            or y == 2019
            and c
            in [
                40,
                90,
                91,
                92,
                93,
                95,
                100,
                101,
                130,
                140,
                260,
                290,
                305,
                310,
                432,
                500,
                530,
                630,
                645,
                651,
                652,
                800,
                850,
                920,
                404,
                437,
                501,
                600,
                625,
                666,
                690,
                732,
                860,
                820,
                790,
                812,
            ]
        ):
            continue
        if (c == 770 and y == 1960) or (c == 220 and y == 1945) or c == 666:
            continue
        raw = r["capname"]
        name = raw.split(" (")[0]
        if c == 2:
            name = "Washington, D.C."
        if entity == "ottoman":
            name = "Constantinople"
        add(
            "istanbul" if entity == "ottoman" else slug(name),
            name,
            y,
            [r["caplong"], r["caplat"]],
            "gw",
            r["country_name"],
            entity,
            True,
            raw,
            "GW record " + str(r["fid"]),
        )
for r in shapefile.Reader(str(src / "pop.zip")).iterRecords():
    c = r.ADM0_A3
    if (r.NAMEASCII == "Los Angeles" and c != "USA") or (
        r.NAMEASCII == "Sydney" and c != "AUS"
    ):
        continue
    if not (
        (
            r.ADM0CAP
            and c
            in [
                *modern,
                "GBR",
                "FRA",
                "DEU",
                "ITA",
                "GRC",
                "ESP",
                "CAN",
                "BRA",
                "EGY",
                "KEN",
                "ETH",
                "MLI",
                "NZL",
                "KHM",
                "PER",
                "ARG",
                "THA",
                "KOR",
                "MAR",
            ]
        )
        or r.NAMEASCII
        in [
            "Sydney",
            "New York",
            "Los Angeles",
            "Osaka",
            "Shanghai",
            "Istanbul",
            "Mumbai",
            "Alexandria",
            "Melbourne",
            "Kyoto",
            "Rio de Janeiro",
            "Toronto",
            "Lagos",
            "Barcelona",
            "Karachi",
            "Kolkata",
            "Samarkand",
        ]
    ):
        continue
    n = r.NAME
    if c == "USA" and r.ADM0CAP:
        n = "Washington, D.C."
    if c == "IND" and r.ADM0CAP:
        n = "New Delhi"
    add(
        slug(n),
        n,
        0,
        [r.LONGITUDE, r.LATITUDE],
        "ne",
        r.ADM0NAME,
        modern.get(c),
        bool(r.ADM0CAP),
        r.NAME,
        "Natural Earth " + str(r.NE_ID),
    )
for pid, id, name, year, i in [
    (423025, "rome", "Rome", 100, "rome"),
    (579885, "athens", "Athens", 100, None),
    (727070, "alexandria", "Alexandria", 100, None),
    (520985, "istanbul", "Byzantium", 100, None),
    (520985, "istanbul", "Constantinople", 500, "byzantine"),
    (520985, "istanbul", "Constantinople", 1200, "byzantine"),
    (599636, "halicarnassus", "Halicarnassus", 100, None),
]:
    p = json.load(open(src / ("pl" + str(pid))))
    add(
        id,
        name,
        year,
        p["reprPoint"],
        "https://pleiades.stoa.org/places/" + str(pid),
        "",
        i,
        bool(i),
        p["title"],
        "Approximate site within a broad evidence period. The year is an editorial viewing point.",
        ", ".join(c["name"] for c in p["creators"]),
    )
write(dest / "cities.json", cities)
write(
    "src/library/cities.json",
    [
        [
            i,
            n,
            [x["year"] for x in obs if x["name"] == n],
            any(x["capital"] for x in obs if x["name"] == n),
        ]
        for i, obs in cities.items()
        for n in dict.fromkeys(x["name"] for x in obs)
    ],
)
for i, p in profiles.items():
    p["geography"] = [
        dict(
            provider="gw" if y else "ne-admin",
            key=str(c) if y else units[c - 20000][1],
            date=y or "v5.1.1",
        )
        for y, c in p["maps"]
    ]
    p["names"] = [
        dict(
            name=p["name"],
            start=p["start"],
            end=p["end"],
            refs=p["refs"],
            note="Editorial scope",
        )
    ]
    p["sources"] = {
        k: refs[k] for k in p["refs"] + sum([link["refs"] for link in p["links"]], [])
    }
    write(dest / (i + ".json"), p)
write(
    "src/library/profiles.json",
    [
        {
            k: p[k]
            for k in [
                "id",
                "name",
                "aliases",
                "type",
                "region",
                "era",
                "start",
                "end",
                "maps",
            ]
        }
        for p in profiles.values()
    ],
)
print(len(cities), "cities", len(profiles), "profiles", len(links), "links")
