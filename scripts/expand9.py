"""Run with the directory of raw files listed in research/phase9.json."""

import csv
import gzip
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

import shapefile
import shapely as g
from shapely.geometry import shape

raw = Path(sys.argv[1])


def read(p):
    return json.loads(Path(p).read_bytes())


def encode(x):
    return json.dumps(
        x, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


def save(p, x):
    Path(p).write_bytes(encode(x))


def digest(b):
    return hashlib.sha256(b).hexdigest()


manifest = {}


def inputfile(f, url):
    p = raw / f
    manifest[f] = {"url": url, "sha256": digest(p.read_bytes())}
    return p


def pack(folder, key, x):
    data = gzip.compress(encode(x), mtime=0)
    sha = digest(data)
    f = key + "-" + sha[:10] + ".bin"
    Path("public/" + folder + "/" + f).write_bytes(data)
    return f, sha, len(data)


aw = "https://raw.githubusercontent.com/AWMC/geodata/master/Cultural-Data/"
maps = [x for x in read("src/library/maps.json") if x["source"] != "awmc"]
units = [x for x in read("src/library/units.json") if not x[0].startswith("awmc-")]
profiles = read("src/library/profiles.json")
rome = next(x for x in profiles if x["id"] == "rome")
p = read("public/library/rome.json")
rome["maps"] = []
p["geography"] = []
for year in [-60, 117, 200]:
    f = "roman_empire_" + ("bce_60" if year < 0 else "ce_" + str(year) + "_extent")
    data = read(
        inputfile(f + ".geojson", aw + "political_shading/" + f + "/" + f + ".geojson")
    )
    poly = g.union_all([g.make_valid(shape(i["geometry"])) for i in data["features"]])
    simple = g.set_precision(poly.simplify(0.015), 0.00001)
    assert simple.is_valid and abs(simple.area - poly.area) < poly.area * 0.005
    key = "awmc-" + str(year)
    name = "Roman Republic" if year < 0 else "Roman Empire"
    r = {
        "key": f,
        "label": name,
        "alternate": "Rome",
        "type": "Reconstructed extent",
        "region": "Mediterranean",
        "authority": "AWMC",
        "uncertain": True,
        "note": "Approximate political shading. Frontier control varied.",
        "bounds": simple.bounds,
        "center": [12.49, 41.89],
        "area": simple.area,
        "polygons": [
            a.__geo_interface__["coordinates"]
            for a in g.get_parts(simple)
            if a.geom_type == "Polygon"
        ],
    }
    assert simple.covers(g.Point(r["center"]))
    file, h, size = pack("maps", key, {"id": key, "source": "awmc", "rows": [r]})
    maps.append({"id": key, "source": "awmc", "file": file, "hash": h, "count": 1})
    if year > 0:
        rome["maps"].append([year, 20000 + len(units)])
        p["geography"].append({"date": year, "key": f, "provider": "awmc"})
    units.append([key, f, name, r["type"], r["region"], "Rome"])
    print(year, simple.bounds, size)
p.update(rome)
for f, x in [
    ("public/library/rome", p),
    ("src/library/maps", maps),
    ("src/library/units", units),
    ("src/library/profiles", profiles),
]:
    save(f + ".json", x)
layer = read("research/layers.json")
keys = read("src/layers/keys.json")
groups = read("src/layers/groups.json")
stops = read("src/layers/stops.json")
for f, key in [("roads", "ancientRoads"), ("aqueducts", "waterways")]:
    data = read(inputfile(f + ".geojson", aw + f + "/" + f + ".geojson"))
    items = []
    for a in data["features"]:
        props = a["properties"]
        if not props.get("Source") or (
            props.get("Roman") != "1"
            if f == "aqueducts"
            else props.get("timeperiod") not in ("R", "RL")
        ):
            continue
        for line in g.get_parts(shape(a["geometry"])):
            if not line.is_valid or line.length < 0.015:
                continue
            path = line.simplify(0.005)
            items.append(
                {
                    "id": key + str(len(items)),
                    "title": props.get("en_name")
                    or props.get("Name")
                    or ("Aqueduct" if f == "aqueducts" else "Road")
                    + " · "
                    + str(props["OBJECTID"]),
                    "p": list(path.interpolate(0.5, normalized=True).coords[0]),
                    "line": [[round(u, 5), round(v, 5)] for u, v, *_ in path.coords],
                    "detail": "Roman period · approximate course · "
                    + props["Source"]
                    + " · AWMC "
                    + str(props["OBJECTID"]),
                }
            )
    file, h, size = pack("layers", key, items)
    layer["packs"][key] = keys["packs"][key] = {
        "file": file,
        "sha256": h,
        "bytes": size,
        "count": len(items),
        "source": "https://github.com/AWMC/geodata",
        "edition": "AWMC · © OpenStreetMap contributors",
        "license": "ODbL 1.0",
    }
    groups[key] = 6
    stops[key] = [117, 200]
    print(key, len(items))
metrics = read("src/studies/metrics.json")
places = read("src/studies/places.json")
w = read("src/studies/globalData.json")
reg = read("research/indicators.json")
for file, id, slug, title, unit, cat, definition, cuts in [
    (
        "mad",
        "MPD.PC",
        "gdp-per-capita-maddison-project-database",
        "Maddison · reconstructed GDP per person",
        "international $ (2011 prices)",
        3,
        "Maddison Project 2023. Inflation and purchasing power adjusted estimates for reporting areas. Historical borders and benchmarks vary. Do not mix with WDI prices or attribute these figures to empires.",
        [1000, 3000, 10000, 30000],
    ),
    (
        "pop",
        "HIST.POP",
        "population",
        "Historical population · modern areas",
        "people",
        2,
        "HYDE 3.3 and Gapminder via OWID. Selected CE estimates through 1949 on modern geography. Modelled values can be highly uncertain. Source precision does not imply census accuracy.",
        [100000, 1000000, 5000000, 20000000],
    ),
]:
    url = "https://ourworldindata.org/grapher/" + slug
    meta = next(
        iter(read(inputfile(file + "meta", url + ".metadata.json"))["columns"].values())
    )
    rows = defaultdict(dict)
    for name, k, y, v in list(csv.reader(inputfile(file, url + ".csv").open()))[1:]:
        if k == "OWID_WRL":
            k = "WLD"
        if (
            k not in places
            or (k != "WLD" and places[k][1] == "Aggregate")
            or int(y) <= 0
            or (file == "pop" and int(y) > 1949)
        ):
            continue
        assert y not in rows[k] and float(v) > 0
        rows[k][y] = v
    rows = dict(sorted(rows.items()))
    provider = meta["citationLong"]
    out, h, size = pack(
        "series",
        id,
        {"id": id, "rows": rows, "definition": definition, "provider": provider},
    )
    dates = sorted({int(y) for a in rows.values() for y in a})
    m = {
        "id": id,
        "category": cat,
        "name": title,
        "unit": unit,
        "start": min(dates),
        "end": max(dates),
        "release": meta["lastUpdated"],
        "scope": list(rows),
        "count": sum(map(len, rows.values())),
        "source": url,
        "file": out,
    }
    metrics = [a for a in metrics if a["id"] != id] + [m]
    w[id] = {"WLD": rows["WLD"]} if "WLD" in rows else {}
    reg[id] = dict(
        **m,
        archive=url + ".csv",
        sha256=manifest[file]["sha256"],
        output=h,
        license="CC BY 4.0",
        verified="2026-12-13",
        definition=definition,
        provider=provider,
        rights=meta["fullMetadata"],
    )
    groups[id] = cat
    keys["cuts"][id] = cuts
    layer["observations"][id] = sum(
        len(v) for k, v in rows.items() if k in layer["matches"]
    )
    stops[id] = sorted(
        {int(y) for k, a in rows.items() if k in layer["matches"] for y in a}
    )
    print(id, len(rows), m["count"], min(dates), max(dates))
for path, x in [
    ("research/layers", layer),
    ("src/layers/keys", keys),
    ("src/layers/groups", groups),
    ("src/layers/stops", stops),
    ("research/indicators", reg),
    ("src/studies/metrics", metrics),
    ("src/studies/globalData", w),
]:
    save(path + ".json", x)
cities = read("public/library/cities.json")
index = read("src/library/cities.json")
ne = inputfile(
    "pop.zip",
    "https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_populated_places.zip",
)
for key in list(cities):
    if key.startswith("ne-") and "reference only" in cities[key][0]["note"]:
        del cities[key]
index = [v for v in index if v[0] in cities]
names = {n.lower() for _, n, *_ in index}
for feat in sorted(shapefile.Reader(str(ne)).records(), key=lambda r: r.SCALERANK):
    n = feat.NAME
    if (
        n.lower() in names
        or not feat.ADM0NAME
        or (not feat.ADM0CAP and feat.SCALERANK > 1)
    ):
        continue
    k = "ne-" + str(feat.NE_ID)
    if k in cities:
        continue
    names.add(n.lower())
    cities[k] = [
        {
            "name": n,
            "raw": n,
            "source": "ne",
            "country": feat.ADM0NAME,
            "capital": bool(feat.ADM0CAP),
            "year": 0,
            "point": [feat.LONGITUDE, feat.LATITUDE],
            "note": feat.FEATURECLA + " · Natural Earth reference only",
            "credit": "Natural Earth 5.1.2",
        }
    ]
    index.append([k, n, [0], bool(feat.ADM0CAP)])
save("public/library/cities.json", cities)
save("src/library/cities.json", index)
print(len(cities))
if Path("research/phase9.json").exists():
    assert manifest == read("research/phase9.json")
save("research/phase9.json", manifest)
