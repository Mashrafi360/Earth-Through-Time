"""Dated viewing anchors within UNESCO site periods. Not exact annual observations."""

import gzip
import hashlib
import json
import sys
from pathlib import Path

import shapefile


def read(n):
    return json.loads(Path(n + ".json").read_bytes())


def write(n, x):
    Path(n + ".json").write_text(
        json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    )


f = Path(sys.argv[1]) / "pop.zip"
assert (
    hashlib.sha256(f.read_bytes()).hexdigest()
    == read("research/phase9")["pop.zip"]["sha256"]
)
ne = {a.NAME: [a.LONGITUDE, a.LATITUDE] for a in shapefile.Reader(str(f)).records()}
records = []
cities = read("public/library/cities")
index = read("src/library/cities")
for n, year, ref, note, entity in [
    (
        "Dunhuang",
        1000,
        440,
        "Mogao caves · Silk Road crossroads. The painted caves record contacts between travellers and religious communities.",
        "",
    ),
    (
        "Palembang",
        1000,
        0,
        "Court of Srivijaya · sea trade between South and East Asia.",
        "sri",
    ),
    (
        "Bukhara",
        1200,
        602,
        "Silk Roads · a Central Asian centre whose streets and monuments preserve many periods of urban life.",
        "",
    ),
    (
        "Quanzhou",
        1200,
        1561,
        "Song and Yuan maritime exchange · stone docks connected workshops producing ceramics and iron to shipping.",
        "",
    ),
    (
        "Venice",
        1200,
        394,
        "Mediterranean exchange · a lagoon port built around water transport and maritime commerce.",
        "",
    ),
    (
        "Timbuktu",
        1500,
        119,
        "Trans-Saharan exchange · manuscripts and salt circulated through this market and centre of scholarship.",
        "songhai",
    ),
    (
        "Djenné",
        1500,
        116,
        "Trans-Saharan exchange · a market linked to the gold trade.",
        "songhai",
    ),
    (
        "Gao",
        1500,
        1139,
        "Niger trade · royal centre of Songhai. Trans-Saharan trade helped support monumental construction.",
        "songhai",
    ),
]:
    url = (
        "https://whc.unesco.org/en/list/" + str(ref) + "/"
        if ref
        else "https://www.britannica.com/place/Srivijaya-empire"
    )
    k = next((key for key, name, *_ in index if name == n), "market-" + str(ref))
    obs = cities.setdefault(k, [])
    city = {
        "name": n,
        "year": year,
        "point": ne[n],
        "source": "market",
        "raw": n,
        "capital": False,
        "credit": url,
        "country": "Trade centre",
        "note": note + " Period example on a modern city anchor.",
    }
    feature = {
        "id": k,
        "title": n,
        "year": year,
        "p": ne[n],
        "url": url,
        "detail": note,
    }
    if entity:
        city["entity"] = feature["entity"] = entity
    records.append(feature)
    cities[k] = sorted(
        [x for x in obs if x["year"] != year] + [city], key=lambda v: v["year"]
    )
    index = [x for x in index if x[:2] != [k, n]] + [
        [
            k,
            n,
            [o["year"] for o in cities[k] if o["name"] == n],
            any(o["capital"] for o in cities[k] if o["name"] == n),
        ]
    ]
write("src/library/cities", index)
write("public/library/cities", cities)
blob = gzip.compress(json.dumps(records, ensure_ascii=False).encode(), mtime=0)
sha = hashlib.sha256(blob).hexdigest()
file = "markets-" + sha[:10] + ".bin"
Path("public/layers/" + file).write_bytes(blob)
for key in ["src/layers/keys", "research/layers"]:
    v = read(key)
    v["packs"]["markets"] = {
        "file": file,
        "sha256": sha,
        "edition": "UNESCO and Britannica · Natural Earth 5.1.2",
        "source": "https://whc.unesco.org/en/list/",
        "license": "Factual summaries · public domain coordinates",
        "count": len(records),
        "bytes": len(blob),
    }
    write(key, v)
for key, val in [("groups", 4), ("stops", [1000, 1200, 1500])]:
    path = "src/layers/" + key
    v = read(path)
    v["markets"] = val
    write(path, v)
