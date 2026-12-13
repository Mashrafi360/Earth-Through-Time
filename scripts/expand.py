"""Build additional atlas packs from pinned original archives. See SOURCES.md."""

import gzip, hashlib, json, sys, shapefile, collections
from pathlib import Path
import shapely as geo
from shapely.geometry import shape

base = Path(sys.argv[1])


def source(filename, sha):
    p = base / filename
    assert hashlib.sha256(p.read_bytes()).hexdigest() == sha
    return p


def output(path, data):
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


def project(g):
    geom = shape(g)
    assert geom.geom_type in ("Polygon", "MultiPolygon")
    if not geom.is_valid:
        geom = geo.make_valid(geom)
        geom = geo.union_all(
            [
                x
                for x in geo.get_parts(geom)
                if x.geom_type in ("Polygon", "MultiPolygon")
            ]
        )
    assert geom.is_valid and geom.area > 0
    simple = geo.set_precision(geom, 0.00001)
    assert simple.is_valid and abs(simple.area - geom.area) < max(
        0.0001, 0.01 * geom.area
    )
    parts = list(geo.get_parts(simple))
    for poly in parts:
        for ring in [poly.exterior, *poly.interiors]:
            assert all(
                abs(a[0] - b[0]) <= 180 for a, b in zip(ring.coords, ring.coords[1:])
            )
    main = max(parts, key=lambda x: x.area)
    point = geo.maximum_inscribed_circle(main, tolerance=0.02).coords[0]
    return dict(
        bounds=simple.bounds,
        center=point,
        area=main.area,
        polygons=[p.__geo_interface__["coordinates"] for p in parts],
    )


extra = []
index = []


def pack(key, rows, provider):
    assert len(set(r["key"] for r in rows)) == len(rows) > 0
    data = gzip.compress(
        json.dumps(
            dict(id=key, rows=rows, source=provider),
            separators=(",", ":"),
            allow_nan=False,
        ).encode(),
        mtime=0,
    )
    sha = hashlib.sha256(data).hexdigest()
    file = f"{key}-{sha[:10]}.bin"
    Path("public/maps/" + file).write_bytes(data)
    extra.append(dict(id=key, source=provider, file=file, hash=sha, count=len(rows)))
    for r in rows:
        index.append(
            [key, r["key"], r["label"], r["type"], r["region"], r["alternate"]]
        )
    print(key, len(rows), len(data))


ne = source(
    "ne_50m_admin_0_countries.zip",
    "5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139",
)
rows = []
for s in shapefile.Reader(str(ne)).iterShapeRecords():
    p = s.record.as_dict()
    rows.append(
        dict(
            key=p["ADM0_A3"],
            label=p["ADMIN"],
            type=p["TYPE"],
            alternate=p["NAME_LONG"],
            region=p["CONTINENT"],
            authority=p["SOVEREIGNT"],
            note=p["NOTE_BRK"] or p["NOTE_ADM0"],
            uncertain=p["TYPE"] in ["Disputed", "Indeterminate"] or bool(p["BRK_DIFF"]),
            **project(s.shape.__geo_interface__),
        )
    )
pack("modern", rows, "ne-admin")
eu = json.load(
    open(
        source(
            "CShapes-Europe.geojson",
            "9831764d2ad17e37bc009031829265621534de097f7b3e8d6928d1a828436279",
        )
    )
)
for y in [1816, 1835, 1850, 1863, 1875, 1885]:
    rows = []
    for f in eu["features"]:
        p = f["properties"]
        if (
            p["Id"] in [200, 210, 211, 220, 225, 230, 235, 325, 350, 380, 390]
            and p["From"] <= y <= p["To"]
        ):
            rows.append(
                dict(
                    key=str(p["Id"]),
                    label=p["Name"],
                    type=p["Status"],
                    alternate="",
                    region="Europe",
                    authority="",
                    note="",
                    uncertain=False,
                    period=[p["From"], p["To"]],
                    **project(f["geometry"]),
                )
            )
    pack("europe-" + str(y), rows, "cs-europe")
output("src/library/maps.json", extra)
output("src/library/units.json", index)
