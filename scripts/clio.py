"""Rebuild dated selections from the pinned Seshat Cliopatria archive."""

from pathlib import Path
import hashlib, gzip, json, sys, zipfile
import shapely as g
from shapely.geometry import shape
from collections import defaultdict

PIN = "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003"
# Thirty-five dates chosen for what the world looked like at turning points:
# Assyria at its height, Alexander's death, Rome at its widest, the Huns, the Mongols, the revolutions.
YEARS = [
    *[-3000, -2500, -1500, -1000, -660, -500, -323, -250, -210, -100],
    *[1, 117, 300, 450, 650, 720, 800, 1000, 1100, 1200, 1227, 1280],
    *[1350, 1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1783],
    *[1812, 1830, 1860],
]
# Which polities are drawn. A union such as "(British Empire)" replaces its parts,
# so an empire is one shape. A polity is drawn when it is large for its time, or
# named below because it mattered more than its size. Everything else stays in the
# source and is counted on the page.
LARGE = [(500, 130e3), (1700, 300e3), (9999, 250e3)]
# The smallest outline that can still be read on the globe.
READABLE = [(451, 0), (1700, 6.5e3), (9999, 20e3)]
MATTERS = set(
    names.strip()
    for names in """
Early Dynastic Period of Egypt|Old Kingdom of Egypt|New Kingdom of Egypt|Twenty-first Dynasty of Egypt|Sumerian City-States|Elam|Indus Valley Civilization|
Babylonia|Assyria|Hittites|Mitanni|Mycenaean Greece|Minoan civilization|Shang Dynasty|Zhou Dynasty|Olmec Civilization|Greek City-States|
Roman Republic|Carthage|Antigonid Macedonia|Kingdom of Axum|Kingdom of Kush|Mayan City-States|Later Mayan City-States|Teotihuacan|
Goguryeo|Goryeo|Joseon|Unified Silla|Kingdom of Israel|Nabataeans|Vandal Kingdom|Burgundian Kingdom|(Merovingian Empire)|
Kingdom of Jerusalem|Republic of Venice|Papal States|Swiss Confederation|(Kingdom of England)|(Anglo-Saxon England)|Commonwealth of England|
Kingdom of Scotland|Kingdom of Denmark|Denmark|Kingdom of Sweden|Old Kingdom of Norway|(Kingdom of Poland)|Grand Duchy of Lithuania|Kingdom of Hungary|
Crown of Aragon|Crown of Castile|Kingdom of Portugal|(Portuguese Empire)|(Dutch Republic)|(Netherlands)|(Habsburg Monarchy)|(Holy Roman Empire)|
Kingdom of Prussia|German Confederation|Austrian Empire|Kingdom of Sardinia|Kingdom of the Two Sicilies|Kingdom of Greece|Kingdom of Belgium|
Byzantine Empire|Abbasid Caliphate|Ottoman Empire|Grand Principality of Moscow|Kingdom of Georgia|Aztec Triple Alliance|Inca Empire|Republic of Haiti|
Ghana Empire|Kingdom of Kongo|Ethiopian Empire|Ashanti Empire|Zululand|Chola Empire|Pala Empire|Mughal Empire|Sikh Empire|
Asuka Japan|Nara Japan|Heian Japan|Kamakura Shogunate|Ashikaga Shogunate|Tokugawa Shogunate|Khmer Empire|Pagan Kingdom|Sukhothai Kingdom|
Ayutthaya Kingdom|Cambodia|Majapahit|Đại Việt|Lê Dynasty|Nguyễn Dynasty
""".replace("\n", "").split("|")
)
# Large on the map, but little known and tied to nothing else in this atlas.
QUIET = set(
    names.strip()
    for names in """
Yuezhi|Minyue|Kingdom of Lysimachus|Atropatene|Minaeans|Wusun|Protectorate of the Western Regions|Indo-Parthians|Indo-Scythians|Indo-Greeks|
Western Satraps|Tuyuhun|Kidarites|(Brythonic Kingdoms)|Kalabhra Dynasty|Kamarupa Kingdom|Nobatia|Kadamba Empire|Alodia|Kingdom of the Suebi|
Yenisei Kyrgyz|Turk Shahis|Maitraka Dynasty|Türgesh|Qocho Kingdom|Kingdom of Dali|Oghuz Turks|Principality of Volhynia|Halych-Volhynia occupation|
Zengid Dynasty|Rasulid Dynasty|Tahirid Sultanate|Kartids|Sarbadars|Jalayirid Sultanate|Yadava Dynasty|Four Oirats|Nogai Horde|Lan Xang|Qara Qoyunlu|
Moghulistan|Eastern Moghulistan|Shaybanids|Wattasid Dynasty|Tümed|Shan States|Khanate of Bukhara|Emirate of Bukhara|Khanate of Kokand|Khanate of Khiva|
Khanate of Sibir|Funj Sultanate|Wadai Empire|Sultanate of Darfur|Jesuit Reducciones|Talpur Dynasty|Panthay Rebellion|Ottoman Tripolitania|
Rustamid Dynasty|Hamdanid Emirates|Chalukya Dynasty|Western Chalukya Empire|Himyarite Kingdom|Lakhmid Kingdom|Zand Dynasty|Nawabs of Bengal|
Khalkha Mongols|Khoshut Khanate|Mexicans|Hungarian Nationalists|State of Buenos Aires|Emirate of Nejd|Eastern Kara-Khanids|Indo-Sasanian Empire|
Eastern Kushans|Shunga Empire|Vakataka Kingdom|Bijapur Sultanate|Sultanate of Johor|Southern Ming|Cyrenaica
""".replace("\n", "").split("|")
)
# Explicit source names. A source may group several states or an archaeological tradition.
GROUPS = set(
    "Sumerian City-States|Greek City-States|Mayan City-States|Later Mayan City-States|Scandinavian minor kingdoms|Spring and Autumn States|Warring States China|Phoenicia".split(
        "|"
    )
)
CULTURES = set(
    "Indus Valley Civilization|Minoan civilization|Mycenaean Greece|Olmec Civilization".split(
        "|"
    )
)
AREAS = {
    "Africa": "Early Dynastic Period of Egypt|Old Kingdom of Egypt|New Kingdom of Egypt|Twenty-first Dynasty of Egypt|Ptolemaic Kingdom|Kingdom of Kush|Kingdom of Axum|Kingdom of Kongo|Kingdom of Numidia|Mauretania|Vandal Kingdom|Ethiopian Empire|Mali Empire|Ghana Empire|Songhai Empire|Bornu Empire|Sokoto Caliphate|Ashanti Empire|Saadi Sultanate|Sharifian Empire|Marinid Sultanate|Almoravid Dynasty|Almohad Caliphate|Carthage|Fatimid Caliphate|Mamluk Sultanate|Muhammad Ali Dynasty|Merina Kingdom|South African Republic|Zululand",
    "Middle East": "Sumerian City-States|Elam|Hittites|Babylonia|Assyria|Neo-Assyrian Empire|Mitanni|Kingdom of Israel|Achaemenid Empire|Seleucid Empire|Parthian Empire|Sasanian Empire|Kingdom of Armenia|Kingdom of Pontus|Nabataeans|Rashidun Caliphate|Umayyad Caliphate|Abbasid Caliphate|Buyid Dynasty|Great Seljuk Empire|Sultanate of Rum|Kingdom of Jerusalem|Ayyubid Sultanate|Kingdom of Georgia|Aq Qoyunlu|Safavid Dynasty|Afsharid Iran|Qajar Dynasty|Ottoman Empire|Emirate of Diriyah",
    "South Asia": "Indus Valley Civilization|Nanda Empire|Maurya Empire|Satavahana Dynasty|Kushan Empire|Gupta Empire|Rashtrakuta Dynasty|Gurjara-Pratihara Dynasty|Pala Empire|Chola Empire|Ghurid Dynasty|Delhi Sultanate|Bahmani Sultanate|Sultanate of Bengal|Vijayanagara Empire|Sur Empire|Mughal Empire|Maratha Empire|Hyderabad State|Sikh Empire",
    "East Asia": "Shang Dynasty|Zhou Dynasty|Spring and Autumn States|Warring States China|Qin Dynasty|Han Dynasty|Western Jin|Liu Song Dynasty|Northern Wei|Goguryeo|Tang Dynasty|Balhae|Unified Silla|Nanzhao|Tibetan Empire|Tibetans|Tibet|Liao Dynasty|Northern Song|Southern Song|Western Xia|Great Jin|Goryeo|Joseon|Yuan Dynasty|Northern Yuan|Ming Dynasty|Qing Dynasty|Taiping Heavenly Kingdom|Asuka Japan|Nara Japan|Heian Japan|Kamakura Shogunate|Ashikaga Shogunate|Warring States Japan|Tokugawa Shogunate",
    "Central Asia": "Scythia|Greco-Bactrian Kingdom|Xiongnu|Xianbei|Rouran Khaganate|Hephthalites|Western Göktürks|Uyghur Khaganate|Khazaria|Kimek-Kipchak confederation|Kara-Khanids|Kara-Khitans|Ghaznavid Empire|Khwarezmid Dynasty|Khwarezmid Empire|Mongol Empire|Chagatai Khanate|Golden Horde|Timurid Empire|Kazakh Khanate|Dzungar Khanate|Durrani Empire|Emirate of Afghanistan",
    "Southeast Asia": "Âu Lạc|Funan|Chenla|Srivijaya|Khmer Empire|Cambodia|Đại Việt|Lê Dynasty|Nguyễn Dynasty|Pagan Kingdom|Sukhothai Kingdom|Ayutthaya Kingdom|Rattanakosin Kingdom|Toungoo Dynasty|Konbaung Dynasty|Burma|Majapahit",
    "North America": "Mayan City-States|Later Mayan City-States|Teotihuacan|Olmec Civilization|Aztec Triple Alliance|Haudenosaunee|United States of America|Republic of Haiti|Federated Republic of Mexico|Second Federal Republic of Mexico|United Provinces of Central America",
    "South America": "Inca Empire|New Granada|Gran Colombia|Granadine Confederation|Venezuela|Republic of Ecuador|Republic of Peru|Bolivia|Río de la Plata|Argentine Confederation|Paraguay|Republic of Chile|Empire of Brazil",
    "Europe": "Greek City-States|Minoan civilization|Mycenaean Greece|Macedonian Empire|Antigonid Macedonia|Roman Republic|Roman Empire|Eastern Roman Empire|Western Roman Empire|Byzantine Empire|Gothia|Hunnic Empire|Burgundian Kingdom|Anglo-Saxon England|Avar Khaganate|Merovingian Empire|Carolingian Empire|Visigothic Kingdom|Scandinavian minor kingdoms|Emirate of Córdoba|Caliphate of Córdoba|Papal States|Republic of Venice|Kievan Rus'|Novgorod Republic|Grand Principality of Moscow|Tsardom of Russia|Russian Empire|Holy Roman Empire|Kingdom of France|Kingdom of England|Commonwealth of England|Kingdom of Scotland|Kingdom of Hungary|Kingdom of Poland|Polish-Lithuania Kingdom|House of Jagiellon|Polish-Lithuanian Commonwealth|Grand Duchy of Lithuania|Kingdom of Denmark|Denmark|Denmark-Norway|Kingdom of Sweden|Swedish Empire|Old Kingdom of Norway|Kalmar Union|United Kingdoms of Sweden and Norway|Crown of Aragon|Crown of Castile|Kingdom of Portugal|Portuguese Empire|Spanish Empire|British Empire|Dutch Republic|Netherlands|Habsburg Monarchy|Austrian Empire|Kingdom of Prussia|German Confederation|Swiss Confederation|First French Empire|Bourbon Kingdom of France|Second French Empire|Kingdom of Sardinia|Kingdom of the Two Sicilies|Kingdom of Greece|Kingdom of Belgium",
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


def limit(steps, year):
    return next(v for top, v in steps if year < top)


def chosen(rows, year):
    """The polities drawn for one date, by size and by name."""
    here = [p for p in rows if p["FromYear"] <= year <= p["ToYear"]]
    unions = {p["Name"] for p in here if p["Name"].startswith("(")}
    apart = [
        p
        for p in here
        if not unions & {m.strip() for m in (p["MemberOf"] or "").split(";")}
    ]
    return [
        p
        for p in apart
        if p["Name"] not in QUIET
        # A short-lived royalist remnant beside the Commonwealth.
        and (p["Name"], year) != ("(Kingdom of England)", 1650)
        and (
            p["Area"] >= limit(LARGE, year)
            or (p["Name"] in MATTERS and p["Area"] >= limit(READABLE, year))
        )
    ], len(apart)


raw = Path(sys.argv[1])
assert digest(raw.read_bytes()) == PIN
by_year = defaultdict(list)
out = {}
with zipfile.ZipFile(raw) as z:
    lines = [
        (idx, line)
        for idx, line in enumerate(z.open("cliopatria.geojson"))
        if line.startswith(b'{ "type": "Feature",')
    ]
meta = []
for idx, line in lines:
    head = line[: line.index(b'"geometry"')].rstrip().rstrip(b",") + b"}"
    p = json.loads(head)["properties"]
    if p["Type"] == "POLITY":
        meta.append(dict(p, idx=idx))
wanted, seen = defaultdict(list), {}
for y in YEARS:
    rows, seen[y] = chosen(meta, y)
    for p in rows:
        wanted[p["idx"]].append(y)
for idx, line in lines:
    active = wanted.get(idx)
    if not active:
        continue
    a = json.loads(line.rstrip().rstrip(b","))
    p = a["properties"]
    # Parentheses mark a union in the source. They are not part of the name.
    n = p["Name"].strip("()")
    assert n in area, n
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
            "Several communities, not a single state."
            if n in GROUPS | CULTURES
            else "Several realms under one crown or ruler, drawn as one."
            if p["Name"].startswith("(")
            else "Approximate reach. Control within this area could vary."
        ),
        wiki=p["Wikipedia"],
        center=[center.x, center.y],
        area=simple.area,
        bounds=simple.bounds,
        polygons=[poly.__geo_interface__["coordinates"] for poly in polys],
    )
    for y in active:
        by_year[y].append(r)
for x in read("src/library/maps"):
    if x["source"] == "clio":
        Path("public/maps/" + x["file"]).unlink(missing_ok=True)
maps = [x for x in read("src/library/maps") if x["source"] != "clio"]
units = [u for u in read("src/library/units") if not u[0].startswith("clio-")]
profiles = read("src/library/profiles")
books = {x["id"]: read("public/library/" + x["id"]) for x in profiles}
associations = {
    k: [
        (m, g)
        for m, g in zip(v["maps"], v["geography"], strict=True)
        if g["provider"] not in ("clio", "awmc", "europe")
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
    # How many polities the source has for this date, drawn or not.
    maps.append(
        dict(id=key, source="clio", file=file, hash=h, count=len(rows), of=seen[y])
    )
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
