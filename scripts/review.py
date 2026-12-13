"""Package from the full offline project after QA. No assets are removed."""

import gzip
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
out = root.parent
skip = {
    ".git": "Local revision metadata",
    "node_modules": "Dependencies and package caches restored by npm ci",
    "test-results": "Ephemeral Playwright state, logs retained in evidence",
    "playwright-report": "Generated test pages",
    "dist": "Vite build output",
    ".ruff_cache": "Python lint cache",
    "__pycache__": "Compiled Python cache",
}
assets = {
    "earth.webp": "Standard physical relief",
    "relief-hd.webp": "High-resolution relief for zoom",
    "valley.webp": "Decorative panel background",
    "overview.webp": "Lightweight world overview",
}
# Preserve a small set of distributable thumbnails along with all credit records.
inventory = json.loads((root / "public/visual/index.json").read_text())
samples = {
    inventory[i]["variants"][0]["file"]
    for i in (0, 1, 4, 5, 44, 51, 91, 123, 259, 260, 282, 439, 535, 542, 546)
}
files, excluded, runtime, captures = [], [], [], []
for path in sorted(root.iterdir()):
    if path.name in skip:
        size = sum(
            p.stat().st_size
            for p in path.rglob("*")
            if p.is_file() and not p.is_symlink()
        )
        excluded.append((path.name + "/", size, skip[path.name]))
        continue
    for p in sorted(path.rglob("*")) if path.is_dir() else [path]:
        if not p.is_file() or p.is_symlink():
            continue
        rel = p.relative_to(root)
        reason = None
        if rel.parts[0] == "screenshots":
            if rel.parts[1] == "phase10":
                captures.append(rel)
                reason = "Phase 10 visual QA in separate screenshot archive"
            else:
                reason = "Prior-phase reference capture"
        elif "__pycache__" in rel.parts:
            reason = "Python cache"
        elif rel.parts[0] == "public":
            if (
                "pairs" in rel.parts
                and p.suffix == ".webp"
                and p.stem not in {"shanghai0", "shanghai1"}
            ):
                reason = "Then and now reproduction, see research/pairs.json"
            elif (
                "visual" in rel.parts and p.suffix == ".webp" and p.name not in samples
            ):
                reason = "WebP reproduction, metadata in public/visual/index.json"
            elif "visual" in rel.parts and p.suffix == ".bin":
                reason = "Compressed archive inventory, full JSON included"
            elif p.suffix == ".bin":
                reason = (
                    "On-demand thematic geography or population density"
                    if "layers" in rel.parts
                    else "On-demand indicator series"
                    if "series" in rel.parts
                    else "Versioned Natural Earth polygons"
                    if "modern" in p.name
                    else "Historical political polygons"
                )
            else:
                reason = assets.get(p.name)
            if reason:
                runtime.append(rel)
        if reason:
            excluded.append((str(rel), p.stat().st_size, reason))
        elif rel.name != "EXCLUSIONS.md":
            files.append(rel)
report = Path("EXCLUSIONS.md")
(root / report).write_text(
    "# Lightweight review exclusions\n\nFile sizes in bytes before compression. "
    "Generated directories use totals for regular files excluding symlinks. "
    "This list describes the packaging workspace. Only the full project contains "
    "all runtime data. No original files were removed.\n\n"
    "| Path | Bytes | Purpose |\n|---|---:|---|\n"
    + "".join(f"| `{rel}` | {size:,} | {why} |\n" for rel, size, why in excluded)
)
files.append(report)
notices = [p for p in files if p.name == "NOTICE.txt"]
credits = (
    notices
    + sorted(p for p in files if p.parent == Path("public") and "license" in p.name)
    + [
        Path("PHASE10.md"),
        Path("FINAL_REPORT.md"),
        Path("COVERAGE10.md"),
        Path("research/phase10-profiles.txt"),
        Path("research/clio.json"),
        Path("PHASE9.md"),
        Path("public/library/zim.json"),
        Path("research/phase9-profiles.txt"),
        Path("research/phase9.json"),
        Path("research/pleiades9.json"),
        Path("COMPARISON.md"),
        Path("DISCOVERY.md"),
        Path("research/discovery.json"),
        Path("research/pairs.json"),
        Path("public/library/byzantine.json"),
        Path("public/library/egypt.json"),
        Path("public/library/maya.json"),
        Path("VISUAL_ARCHIVE.md"),
        Path("public/visual/index.json"),
        Path("research/visuals.json"),
        Path("STATISTICS.md"),
        Path("LAYERS.md"),
        Path("research/layers.json"),
        Path("research/indicators.json"),
        Path("SOURCES.md"),
        Path("DATA_ARCHITECTURE.md"),
        Path("public/library/cities.json"),
        Path("public/library/ottoman.json"),
        Path("research/references.json"),
    ]
)
assert len(notices) == 7 and len(captures) >= 64
assert all(
    (root / p).is_file()
    for p in [
        "REVIEW_REPORT.md",
        "PERFORMANCE.md",
        "evidence/tests.txt",
        "package-lock.json",
    ]
)


def sample(z, key, date, license_id, notice):
    (p,) = [f for f in runtime if f.name.startswith(key + "-")]
    data = json.loads(gzip.decompress((root / p).read_bytes()))
    data["rows"] = sorted(data["rows"], key=lambda r: len(json.dumps(r)))[:2]
    data.update(
        sample="At most two complete features. Do not load as a snapshot.",
        originalPack=str(p),
        reference=date,
        license=license_id,
        credit=notice,
    )
    z.writestr(f"review/samples/{key}.json", json.dumps(data, ensure_ascii=False))


for suffix, selections in [
    ("-review", files),
    ("-screenshots", captures + credits),
    ("", files + runtime),
]:
    path = out / ("earth-through-time-phase-10" + suffix + ".zip")
    with ZipFile(path, "w", ZIP_DEFLATED, compresslevel=7) as z:
        for item in sorted(selections):
            z.write(root / item, str(item))
        if suffix == "-review":
            sample(
                z,
                "clio-1250",
                "Cliopatria 1250 CE partial estimates",
                "CC BY 4.0",
                "public/maps/NOTICE.txt",
            )
            sample(
                z,
                "modern",
                "Natural Earth 5.1.1, 2022-05-12",
                "Public domain",
                "public/maps/NOTICE.txt",
            )
            sample(
                z,
                "europe-1850",
                "CShapes-Europe annual 1850",
                "CC BY-NC-SA 4.0",
                "public/maps/NOTICE.txt",
            )
            sample(
                z,
                "gw-1914",
                "CShapes 2.0 January 1914",
                "CC BY-NC-SA 4.0",
                "public/history/NOTICE.txt",
            )
            sample(
                z,
                "awmc-117",
                "Roman Empire, estimated 117 CE",
                "ODbL 1.0",
                "public/maps/NOTICE.txt",
            )
            layers = json.loads((root / "research/layers.json").read_text())
            for k, entry in layers["packs"].items():
                raw = json.loads(
                    gzip.decompress(
                        (root / "public/layers" / entry["file"]).read_bytes()
                    )
                )
                subset = (
                    raw[:3]
                    if k != "density"
                    else {
                        "IND": {str(y): raw["IND"][str(y)] for y in [100, 1500, 2019]}
                    }
                )
                z.writestr(
                    f"review/samples/{k}.json",
                    json.dumps(
                        {
                            "edition": entry,
                            "notice": "Partial sample. See public/layers/NOTICE.txt and research/layers.json",
                            "sample": subset,
                        },
                        ensure_ascii=False,
                    ),
                )
            registry = json.loads((root / "research/indicators.json").read_text())
            for code in [
                "SP.POP.TOTL",
                "OWID.CO2",
                "SE.ADT.LITR.ZS",
                "MPD.PC",
                "HIST.POP",
            ]:
                entry = registry[code]
                data = json.loads(
                    gzip.decompress(
                        (root / "public/series" / entry["file"]).read_bytes()
                    )
                )
                data["rows"] = {
                    key: {
                        y: v
                        for y, v in series.items()
                        if (
                            1800 <= int(y) <= 1820
                            if code in ("HIST.POP", "MPD.PC")
                            else 2017 <= int(y) <= 2020
                        )
                    }
                    for key, series in data["rows"].items()
                    if key in ["WLD", "IND", "GHA"]
                }
                data["notice"] = (
                    "Partial sample, see public/series/NOTICE.txt and research/indicators.json"
                )
                z.writestr(
                    "review/samples/" + code + ".json",
                    json.dumps(data, ensure_ascii=False),
                )
            assert not any(n.endswith(".bin") for n in z.namelist())
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert len(z.namelist()) == len(set(z.namelist()))
        print(
            path.name,
            path.stat().st_size,
            "bytes",
            len(z.namelist()),
            "entries",
            hashlib.sha256(path.read_bytes()).hexdigest(),
        )
