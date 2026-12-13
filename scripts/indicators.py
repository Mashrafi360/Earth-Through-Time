"""Rebuild reviewed WDI extracts and Census summary. Python 3, no dependencies."""

import csv, io, zipfile, json, hashlib, gzip, re, sys, math, subprocess
from pathlib import Path

base = Path(sys.argv[1])
out = Path("public/series")
out.mkdir(exist_ok=True)
root = Path("src/studies")


def get(file, url):
    p = base / file
    if not p.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["curl", "-fsSL", "--retry", "2", url, "-o", str(p)], check=True)
    return p.read_bytes()


def encode(x):
    return json.dumps(
        x, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


def digest(b):
    return hashlib.sha256(b).hexdigest()


def table(z, prefix):
    (name,) = [k for k in z.namelist() if k.startswith(prefix)]
    return list(csv.reader(io.StringIO(z.read(name).decode("utf-8-sig"))))


groups = "WLD SAS SSF LCN ECS EAS MEA NAC".split()
catalog = []
world = {}
entities = {}
manifest = {}
locked = Path("research/indicators.json")
pins = json.loads(locked.read_text()) if locked.exists() else {}
for line in Path("research/codes.txt").read_text().splitlines():
    cat, *codes = line.split()
    for code in codes:
        if pins and code not in pins:
            continue
        url = (
            "https://api.worldbank.org/v2/en/indicator/" + code + "?downloadformat=csv"
        )
        page = "https://data.worldbank.org/indicator/" + code
        raw = get("wb/" + code, url)
        rights = get("rights/" + code, page).decode()
        match = re.search('CC BY[^<"]{0,18}|Custom License|CC0', rights)
        if not raw.startswith(b"PK") or not match or match[0] != "CC BY-4.0":
            continue
        z = zipfile.ZipFile(io.BytesIO(raw))
        data = table(z, "API")
        release = data[2][1]
        meta = table(z, "Metadata_Indicator")[1]
        assert meta[0] == code and meta[2] and meta[3] and release <= "2026-12-12"
        countries = {r[0]: r[1] for r in table(z, "Metadata_Country")[1:] if r}
        years = [int(y) for y in data[4][4:] if y]
        assert years == list(range(1960, max(years) + 1))
        rows = {}
        for r in data[5:]:
            if not r:
                continue
            name, k, _, indicator = r[:4]
            if k not in groups and not countries.get(k):
                continue
            assert (
                k not in rows and indicator == code and re.fullmatch("[A-Z0-9]{3}", k)
            )
            series = {
                str(y): v for y, v in zip(years, r[4:]) if y <= 2024 and v.strip()
            }
            assert all(math.isfinite(float(v)) for v in series.values())
            if series:
                rows[k] = series
                entities[k] = [name, countries.get(k) or "Aggregate"]
        if not rows:
            continue
        dates = sorted(set().union(*rows.values()))
        label = meta[1]
        unit = {
            "SP.POP.TOTL": "people",
            "SM.POP.NETM": "people",
            "SP.URB.TOTL": "people",
            "IS.AIR.PSGR": "passengers",
            "SI.POV.GINI": "index points",
            "SL.UEM.TOTL.ZS": "% of labor force",
            "NV.IND.TOTL.ZS": "% of GDP",
        }.get(code, label.split("(")[-1].rstrip(")"))
        item = dict(
            id=code,
            category=int(cat),
            name=label,
            unit=unit,
            start=int(dates[0]),
            end=int(dates[-1]),
            release=release,
            scope=list(rows),
            count=sum(map(len, rows.values())),
            source=page,
        )
        obj = dict(id=code, definition=meta[2], provider=meta[3], rows=rows)
        blob = gzip.compress(encode(obj), mtime=0)
        item["file"] = code + "-" + digest(blob)[:10] + ".bin"
        manifest[code] = dict(
            **item,
            archive=url,
            sha256=digest(raw),
            output=digest(blob),
            license="CC BY 4.0",
            verified="2026-12-12",
            definition=meta[2],
            provider=meta[3],
        )
        if pins:
            assert pins[code]["sha256"] == digest(raw), code
        (out / item["file"]).write_bytes(blob)
        catalog.append(item)
        world[code] = {k: rows[k] for k in groups if k in rows}
page = "https://ourworldindata.org/grapher/co-emissions-per-capita"
meta = next(
    iter(json.loads(get("more4-5", page + ".metadata.json"))["columns"].values())
)
licenses = json.loads(get("owmeta", meta["fullMetadata"]))["origins"]
assert licenses and all(x["license"]["name"] == "CC BY 4.0" for x in licenses)
raw = get("more4-6", page + ".csv")
rows = {}
cross = json.loads((root / "crosswalk.json").read_text())
for name, k, y, v in list(csv.reader(io.StringIO(raw.decode())))[1:]:
    if k == "OWID_WRL":
        k = "WLD"
    if (
        k not in ["WLD", *cross.values()]
        or int(y) > 2023
        or (k != "WLD" and int(y) < 1960)
    ):
        continue
    assert k in entities and math.isfinite(float(v)) and y not in rows.setdefault(k, {})
    rows[k][y] = v
code = "OWID.CO2"
obj = dict(
    id=code,
    definition=meta["descriptionShort"]
    + " Territorial estimate divided by estimated population. Earlier national series may reflect reconstructed geography.",
    provider=meta["citationLong"],
    rows=rows,
)
blob = gzip.compress(encode(obj), mtime=0)
item = dict(
    id=code,
    category=12,
    name=meta["titleShort"],
    unit=meta["unit"],
    start=1750,
    end=2023,
    release=meta["lastUpdated"],
    scope=list(rows),
    count=sum(map(len, rows.values())),
    source=page,
    file=code + "-" + digest(blob)[:10] + ".bin",
)
manifest[code] = dict(
    **item,
    archive=page + ".csv",
    sha256=digest(raw),
    output=digest(blob),
    license="CC BY 4.0",
    verified="2026-12-12",
    definition=obj["definition"],
    provider=obj["provider"],
    rights=meta["fullMetadata"],
)
(out / item["file"]).write_bytes(blob)
catalog.append(item)
world[code] = {"WLD": rows["WLD"]}
if code in pins:
    assert manifest == pins
assert len(catalog) >= 40 and len(set(entities) - set(groups)) >= 150
census = "https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html"
early = []
for row in re.findall("<tr>(.*?)</tr>", get("check4-1", census).decode(), re.S):
    cells = [
        re.sub("<[^>]+>|&nbsp;|,", "", v).strip()
        for v in re.findall("<td.*?>(.*?)</td>", row, re.S)
    ]
    if cells and re.fullmatch("[0-9]+ (BC|AD)", cells[0]):
        y = int(cells[0].split()[0]) * (-1 if "BC" in cells[0] else 1)
        lo, hi = int(cells[1]), int(cells[2] or cells[1])
        assert lo <= hi and y != 0
        early.append([y, lo, hi])
assert len(early) == 39
locked.write_bytes(encode(manifest))
for name, v in dict(
    metrics=catalog,
    places=entities,
    globalData=world,
    early=dict(source=census, rows=early),
).items():
    (root / (name + ".json")).write_bytes(encode(v))
print(
    len(catalog),
    len(set(entities) - set(groups)),
    sum(m["count"] for m in catalog),
    len(early),
)
