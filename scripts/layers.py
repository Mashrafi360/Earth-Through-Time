"""Generate on-demand geographic editions. Run at project root with a cache path."""

import csv, gzip, hashlib, io, json, math, sys, zipfile, subprocess
from pathlib import Path
import shapefile
from shapely.geometry import LineString

cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True)
urls = Path("research/layer-urls.txt").read_text().splitlines()
root = Path("public/layers")


def read(p):
    return json.loads(Path(p).read_text())


def sha(b):
    return hashlib.sha256(b).hexdigest()


def encode(x):
    return json.dumps(
        x, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


reg = Path("research/layers.json")
pins = read(reg) if reg.exists() else {}
manifest = {"inputs": {}, "packs": {}}


def fetch(file, url):
    path = cache / file
    if not path.exists():
        subprocess.run(["curl", "-fsSL", url, "-o", str(path)], check=True)
    raw = path.read_bytes()
    manifest["inputs"][file] = {"url": url, "sha256": sha(raw)}
    if pins:
        assert manifest["inputs"][file] == pins["inputs"][file]
    return raw


def pack(id, data, edition, source, license):
    assert data
    raw = gzip.compress(encode(data), mtime=0)
    name = id + "-" + sha(raw)[:10] + ".bin"
    (root / name).write_bytes(raw)
    manifest["packs"][id] = dict(
        file=name,
        sha256=sha(raw),
        edition=edition,
        source=source,
        license=license,
        count=len(data),
        bytes=len(raw),
    )
    print(id, len(data), len(raw), flush=True)


def coord(x, y):
    assert -180 <= x <= 180 and -90 <= y <= 90
    return [round(x, 5), round(y, 5)]


def feature(id, title, detail, x, y, **fields):
    return dict(id=str(id), title=title, detail=detail, p=coord(x, y), **fields)


for n in ["ports", "railroads", "roads"]:
    file = n + ".zip"
    url = "https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_" + file
    raw = fetch(file, url)
    z = zipfile.ZipFile(io.BytesIO(raw))
    version = next(z.read(k).decode().strip() for k in z.namelist() if "VERSION" in k)
    out = []
    with shapefile.Reader(str(cache / file)) as r:
        for rec in r.iterRecords():
            d = rec.as_dict()
            if n == "ports":
                point = r.shape(rec.oid).points[0]
                if d["name"]:
                    out.append(
                        feature(
                            d["ne_id"], d["name"], "Port · modern inventory", *point
                        )
                    )
                continue
            if d["featurecla"] not in ["Railroad", "Road"] or d["scalerank"] > (
                4 if n == "railroads" else 3
            ):
                continue
            shape = r.shape(rec.oid)
            for i, part in enumerate(
                shape.__geo_interface__["coordinates"]
                if shape.shapeType == 3 and len(shape.parts) > 1
                else [shape.points]
            ):
                if len(part) < 2:
                    continue
                pts = [coord(*v) for v in LineString(part).simplify(0.025).coords]
                if (
                    len(pts) < 2
                    or pts[0] == pts[-1]
                    or any(abs(a[0] - b[0]) > 180 for a, b in zip(pts, pts[1:]))
                ):
                    continue
                key = str(rec.oid) + "-" + str(i)
                out.append(
                    feature(
                        key,
                        d.get("name") or d["featurecla"] + " · " + key,
                        d.get("type") or "Generalized rail segment",
                        *pts[len(pts) // 2],
                        line=pts,
                    )
                )
    pack(n, out, "Natural Earth 10m v" + version, url, "Public domain")
url = "https://wri-dataportal-prod.s3.amazonaws.com/manual/global_power_plant_database_v_1_3.zip"
z = zipfile.ZipFile(io.BytesIO(fetch("plants.zip", url)))
assert b"CC BY 4.0" in z.read("README.txt")
out = []
for r in csv.DictReader(
    io.TextIOWrapper(z.open("global_power_plant_database.csv"), encoding="utf-8-sig")
):
    v = r["generation_gwh_2019"]
    if v and float(v) > 0:
        out.append(
            feature(
                r["gppd_idnr"],
                r["name"],
                r["primary_fuel"] + " · " + r["country_long"],
                float(r["longitude"]),
                float(r["latitude"]),
                value=float(v),
                credit=r["source"],
            )
        )
pack("plants", out, "2019 reported GWh · WRI v1.3.0", url, "CC BY 4.0")
geo = read("src/studies/places.json")
mapping = {
    r[1]: r[2]
    for r in read("src/library/units.json")
    if r[0] == "modern" and r[1] in geo and geo[r[1]][1] != "Aggregate"
}
assert len(mapping) == 212
manifest["matches"] = mapping
meta = next(iter(json.loads(fetch("file16", urls[15]))["columns"].values()))
licenses = json.loads(fetch("density-meta", meta["fullMetadata"]))["origins"]
assert {v["license"]["name"] for v in licenses} == {
    "CC BY 4.0",
    "CC BY 3.0 IGO",
    "CC BY-NC-SA 3.0 IGO",
}
manifest["density"] = {
    "credit": meta["citationLong"],
    "rights": [r["license"] for r in licenses],
}
density = {}
for _, code, y, v in list(csv.reader(io.StringIO(fetch("file15", urls[14]).decode())))[
    1:
]:
    if code in mapping and int(y) != 0 and int(y) <= 2023:
        assert (
            math.isfinite(float(v))
            and float(v) >= 0
            and y not in density.setdefault(code, {})
        )
        density[code][y] = v
pack(
    "density",
    density,
    meta["lastUpdated"],
    urls[14],
    "CC BY-NC-SA 3.0 IGO with underlying credits",
)
events = []
cities = read("public/library/cities.json")
for y, city, label, subject in [
    (330, "istanbul", "Constantinople", "byzantine"),
    (1204, "istanbul", "Constantinople", "byzantine"),
    (1324, "cairo", "Cairo", "mali"),
    (1453, "istanbul", "Constantinople", "ottoman"),
    (1521, "mexico-city", "Tenochtitlan", "aztec"),
    (1644, "beijing", "Beijing", "qing"),
]:
    p = read("public/library/" + subject + ".json")
    event = next(e for e in p["events"] if e["date"]["year"] == y)
    loc = next(c for c in cities[city] if c["year"] == 0)
    events.append(
        feature(
            str(y) + "-" + city,
            label + " · " + event["title"],
            event["text"],
            *loc["point"],
            year=y,
            entity=subject,
            credit=loc["note"],
            url=p["sources"][event["refs"][0]],
        )
    )
pack(
    "events",
    events,
    "City-scale references · approximate",
    "/library/NOTICE.txt",
    "Original notes and public-domain reference points",
)
group = {
    m["id"]: (2 if m["category"] == 11 else m["category"])
    for m in read("src/studies/metrics.json")
}
group.update(density=2, plants=13, ports=4, railroads=6, roads=6, events=15)
Path("src/layers/groups.json").write_bytes(encode(group))
stops = {
    "events": [r["year"] for r in events],
    "plants": [2019],
    "roads": [],
    "railroads": [],
    "ports": [],
}
cuts = {}
for m in read("src/studies/metrics.json") + [dict(id="density")]:
    data = (
        density
        if m["id"] == "density"
        else json.loads(gzip.decompress(Path("public/series", m["file"]).read_bytes()))[
            "rows"
        ]
    )
    values = sorted(
        float(v) for k, row in data.items() if k in mapping for v in row.values()
    )
    dates = sorted({int(y) for k, row in data.items() if k in mapping for y in row})
    stops[m["id"]] = [
        y
        for y in dates
        if y in [dates[0], dates[-1], 1, 2019]
        or y % (5 if y >= 1900 else 50 if y >= 1500 else 500) == 0
    ]
    cuts[m["id"]] = sorted(
        set(float(f"{values[len(values) * i // 5]:.3g}") for i in range(1, 5))
    )
    manifest.setdefault("observations", {})[m["id"]] = len(values)
Path("src/layers/stops.json").write_bytes(encode(stops))
Path("src/layers/keys.json").write_bytes(
    encode(dict(cuts=cuts, packs=manifest["packs"], events=[r["year"] for r in events]))
)
if pins:
    assert pins == manifest
reg.write_bytes(encode(manifest))
