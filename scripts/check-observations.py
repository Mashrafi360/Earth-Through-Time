"""Independent CSV comparison against local original archives for publication QA."""

import csv
import gzip
import io
import json
import sys
import zipfile
from pathlib import Path

cache = Path(sys.argv[1])
root = Path("src/studies")
metrics = json.loads((root / "metrics.json").read_text())
count = zero = gaps = 0
for metric in metrics:
    code = metric["id"]
    pack = json.loads(
        gzip.decompress((Path("public/series") / metric["file"]).read_bytes())
    )
    rows = pack["rows"]
    verified = 0
    if code in ("HIST.POP", "MPD.PC"):
        src = Path(sys.argv[2]) / ("pop" if code == "HIST.POP" else "mad")
        for _, geo, y, v in list(csv.reader(src.open()))[1:]:
            if geo == "OWID_WRL":
                geo = "WLD"
            if geo in rows and int(y) > 0 and (code == "MPD.PC" or int(y) <= 1949):
                assert rows[geo][y] == v
                verified += 1
    elif code == "OWID.CO2":
        for _, geo, y, v in list(csv.reader((cache / "more4-6").open()))[1:]:
            if geo == "OWID_WRL":
                geo = "WLD"
            if geo in rows and int(y) <= 2023 and (geo == "WLD" or int(y) >= 1960):
                assert rows[geo][y] == v
                verified += 1
    else:
        with zipfile.ZipFile(cache / "wb" / code) as z:
            (csvfile,) = [n for n in z.namelist() if n.startswith("API_")]
            src = io.TextIOWrapper(z.open(csvfile), encoding="utf-8-sig")
            for _ in range(4):
                next(src)
            for original in csv.DictReader(src):
                geo = original["Country Code"]
                if geo not in rows:
                    continue
                for year in range(1960, 2025):
                    y = str(year)
                    v = original.get(y)
                    if v:
                        assert rows[geo][y] == v
                        zero += int(float(v) == 0)
                        verified += 1
                    else:
                        assert y not in rows[geo]
                        gaps += 1
    assert metric["count"] == verified
    count += verified
    print(code, verified)
print("Exact original values", count)
print("WDI zero observations", zero)
print("WDI gaps within retained rows in 1960-2024", gaps)
assert zero and gaps
