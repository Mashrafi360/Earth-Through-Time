"""Rebuild dated selections from the pinned Seshat Cliopatria archive."""

from pathlib import Path
import hashlib, gzip, json, sys, zipfile
import shapely as g
from shapely.geometry import shape
from collections import defaultdict

PIN = "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003"
YEARS = [
    -3000,
    -2500,
    -1500,
    -1000,
    -500,
    -300,
    -200,
    1,
    300,
    500,
    650,
    750,
    900,
    1000,
    1100,
    1200,
    1220,
    1250,
    1280,
    1350,
    1400,
    1450,
    1500,
    1550,
    1600,
    1650,
    1700,
    1750,
    1800,
]
# Explicit source names. A source may group several states or an archaeological tradition.
GROUPS = set(
    "Sumerian City-States|Greek City-States|Mayan City-States|Later Mayan City-States|Pyu City-States|Greek Colonies".split(
        "|"
    )
)
CULTURES = set(
    "Indus Valley Civilization|Minoan civilization|Mycenaean Greece|Olmec Civilization|Zapotec Civilization|Classic Veracruz Culture".split(
        "|"
    )
)
AREAS = {
    "Africa": "Early Dynastic Period of Egypt|Old Kingdom of Egypt|New Kingdom of Egypt|Twenty-first Dynasty of Egypt|Kingdom of Kush|Kingdom of Axum|Kingdom of Kongo|Ethiopian Empire|Mali Empire|Ghana Empire|Songhai Empire|Empire of Kanem|Makuria|Funj Sultanate|Saadi Sultanate|Carthage|Numidia|Alodia|Almohad Caliphate|Fatimid Caliphate|Mamluk Sultanate|Hafsid Dynasty",
    "Middle East": "Sumerian City-States|Elam|Hittites|Babylonia|Assyria|Neo-Assyrian Empire|Achaemenid Empire|Sasanian Empire|Parthian Empire|Kingdom of Armenia|Umayyad Caliphate|Abbasid Caliphate|Rashidun Caliphate|Safavid Dynasty|Ottoman Empire|Sultanate of Rum|Ilkhanate|Lakhmid Kingdom|Himyarite Kingdom|Mitanni|Kingdom of Jerusalem|Ayyubid Dynasty|Seleucid Empire",
    "South Asia": "Indus Valley Civilization|Maurya Empire|Gupta Empire|Magadha - Haryanka Dynasty|Janapada of Kosala|Janapada of Avanti|Satavahana Dynasty|Kushan Empire|Chola Empire|Sena Dynasty|Pala Empire|Chalukya Dynasty|Sultanate of Bengal|Mughal Empire|Vijayanagara Empire|Maratha Empire|Nawabs of Bengal|Anurādhapura|Vakataka Kingdom|Pandya Empire|Jaffna kingdom",
    "East Asia": "Shang Dynasty|Zhou Dynasty|Eastern Zhou|Qin|Chu|Han Dynasty|Northern Wei|Goguryeo|Tang Dynasty|Liao Dynasty|Great Jin|Northern Song|Southern Song|Yuan Dynasty|Ming Dynasty|Qing Dynasty|Goryeo|Joseon|Balhae|Tibetan Empire|Heian Japan|Kamakura Shogunate|Tokugawa Shogunate|Ashikaga Shogunate|Nara Japan|Southern Qi|Western Xia",
    "Central Asia": "Mongol Empire|Chagatai Khanate|Golden Horde|Timurid Empire|Khwarezmid Empire|Samanid Empire|Ghaznavid Empire|Kazakh Khanate|Dzungar Khanate|Khanate of Khiva|Uyghur Khaganate|Rouran Khaganate",
    "Southeast Asia": "Srivijaya|Majapahit|Funan|Chámpa|Pyu City-States|Khmer Empire|Pagan Kingdom|Ayutthaya Kingdom|Toungoo Dynasty|Sukhothai Kingdom|Sultanate of Malacca|Sultanate of Gowa|Sultanate of Perak|Sunda Kingdom|Water Chenla|Land Chenla",
    "North America": "Mayan City-States|Later Mayan City-States|Teotihuacan|Olmec Civilization|Zapotec Civilization|Aztec Triple Alliance|Classic Veracruz Culture",
    "South America": "Inca Empire|Chimu Empire|Chimor",
    "Europe": "Greek City-States|Greek Colonies|Minoan civilization|Mycenaean Greece|Roman Republic|Roman Empire|Eastern Roman Empire|Western Roman Empire|Byzantine Empire|Kingdom of the Franks|Kingdom of France|Kingdom of Hungary|Kingdom of England|Kingdom of Sweden|Kingdom of Poland|Old Kingdom of Norway|Kingdom of Great Britain|Kingdom of Spain|Holy Roman Empire|Caliphate of Córdoba|Crown of Castile|Republic of Venice|Novgorod Republic|Polish-Lithuanian Commonwealth|Visigothic Kingdom|Ostrogothic Kingdom|Grand Duchy of Lithuania|Kievan Rus'|First Bulgarian Empire|Tsardom of Russia|Kingdom of the Lombards|Grand Principality of Moscow",
}
area = {n: r for r, ns in AREAS.items() for n in ns.split("|")}
links = json.loads(Path("research/clio-links.json").read_text())


def encode(x):
    return json.dumps(
        x, separators=(",", ":"), ensure_ascii=False, allow_nan=False
    ).encode()


def read(p):
    return json.loads(Path(p + ".json").read_bytes())


def save(p, x):
    Path(p + ".json").write_bytes(encode(x))


def digest(b):
    return hashlib.sha256(b).hexdigest()


def fmt(n):
    return str(abs(n)) + (" BCE" if n < 0 else " CE")


def parts(s):
    if s.geom_type == "Polygon" and not s.is_empty:
        yield s
    elif hasattr(s, "geoms"):
        for child in s.geoms:
            yield from parts(child)


raw = Path(sys.argv[1])
assert digest(raw.read_bytes()) == PIN
by_year = defaultdict(list)
out = {}
with zipfile.ZipFile(raw) as z:
    for idx, line in enumerate(z.open("cliopatria.geojson")):
        if not line.startswith(b'{ "type": "Feature",'):
            continue
        a = json.loads(line.rstrip().rstrip(b","))
        p = a["properties"]
        n = p["Name"]
        if n not in area or p["Type"] != "POLITY":
            continue
        active = [y for y in YEARS if p["FromYear"] <= y <= p["ToYear"]]
        if not active:
            continue
        s = g.union_all(list(parts(g.make_valid(shape(a["geometry"])))))
        assert s.area > 0
        for eps in [0.035, 0.01, 0.001, 0]:
            simple = g.set_precision(s.simplify(eps), 0.00001)
            if simple.is_valid and abs(simple.area - s.area) < s.area * 0.02:
                break
        else:
            raise ValueError(n)
        polys = list(parts(simple))
        center = max(polys, key=lambda poly: poly.area).representative_point()
        kind = (
            "Cultural extent"
            if n in CULTURES
            else "Group of settlements"
            if n in GROUPS
            else "Political estimate"
        )
        key = "c" + str(idx)
        out[key] = {k: v for k, v in p.items() if v not in (None, "")}
        r = dict(
            key=key,
            label=n,
            alternate="",
            region=area[n],
            type=kind,
            authority="Cliopatria",
            uncertain=True,
            period=[p["FromYear"], p["ToYear"]],
            note="Source interval "
            + fmt(p["FromYear"])
            + " – "
            + fmt(p["ToYear"])
            + ". "
            + (
                "Multiple communities, not a single state."
                if n in GROUPS | CULTURES
                else "Approximate reach. Control within this area could vary."
            ),
            center=[center.x, center.y],
            area=simple.area,
            bounds=simple.bounds,
            polygons=[poly.__geo_interface__["coordinates"] for poly in polys],
        )
        for y in active:
            by_year[y].append(r)
maps = [x for x in read("src/library/maps") if x["source"] != "clio"]
units = [u for u in read("src/library/units") if not u[0].startswith("clio-")]
profiles = read("src/library/profiles")
books = {x["id"]: read("public/library/" + x["id"]) for x in profiles}
associations = {
    k: [
        (m, g)
        for m, g in zip(v["maps"], v["geography"], strict=True)
        if g["provider"] != "clio"
    ]
    for k, v in books.items()
}
for y in YEARS:
    key = "clio-" + str(y)
    rows = sorted(by_year[y], key=lambda r: -r["area"])
    assert rows
    for r in rows:
        ident = links.get(r["label"])
        if ident in books:
            b = books[ident]
            if b["start"]["year"] <= y <= (b.get("end") or {}).get("year", 2026):
                associations[ident].append(
                    (
                        [y, 20000 + len(units)],
                        dict(provider="clio", key=r["key"], date=y),
                    )
                )
        units.append([key, r["key"], r["label"], r["type"], r["region"], ""])
    blob = gzip.compress(encode(dict(id=key, source="clio", rows=rows)), mtime=0)
    h = digest(blob)
    file = key + "-" + h[:10] + ".bin"
    Path("public/maps/" + file).write_bytes(blob)
    maps.append(dict(id=key, source="clio", file=file, hash=h, count=len(rows)))
    print(y, len(rows), len(blob))
for x in profiles:
    k = x["id"]
    b = books[k]
    a = sorted(associations[k])
    b["maps"] = x["maps"] = [m for m, _ in a]
    b["geography"] = [m for _, m in a]
    if any(m["provider"] == "clio" for m in b["geography"]):
        print(k, [m[0] for m, _ in a])
    save("public/library/" + k, b)
save("src/library/profiles", profiles)
save("src/library/maps", maps)
save("src/library/units", units)
save(
    "research/clio",
    dict(
        sha256=PIN,
        license="CC BY 4.0",
        url="https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip",
        source="Bennett et al. (2025) · https://doi.org/10.1038/s41597-025-04516-9",
        records=out,
    ),
)
