"""Optional deep checks against the original downloaded source files and built assets."""

from pathlib import Path
from hashlib import sha256
from collections import Counter
import re, csv, sys, json

art, photos = map(Path, sys.argv[1:3])


def read(p):
    return json.loads(Path(p).read_bytes())


def check(p, h):
    assert sha256(p.read_bytes()).hexdigest() == h, p.name


works = read("research/visuals.json")
cma = {r["id"][4:] for r in works if r["id"].startswith("cma-")}
seen = set()
for r in csv.DictReader((art / "cma.csv").open(encoding="utf-8-sig")):
    if r["id"] in cma:
        assert r["share_license_status"] == "CC0" and not r["copyright"], r["id"]
        seen.add(r["id"])
assert seen == cma
print("CMA matched CC0 and blank copyright fields", len(seen))
for a in works:
    check(art / "cache" / a["id"], a["hash"])
print("Original archive digests", len(works))
for a in read("research/pairs.json"):
    for b in a["images"]:
        check(photos / (b["id"] + ".jpg"), b["sha256"])
print("Original comparison digests", 2 * len(read("research/pairs.json")))
print("Archive terms", Counter(r["license"] for r in works))
print(
    "Pair terms",
    Counter(r["license"] for a in read("research/pairs.json") for r in a["images"]),
)
dist = Path("dist")
public = [f for f in Path("public").rglob("*") if f.is_file()]
for p in public:
    check(dist / p.relative_to("public"), sha256(p.read_bytes()).hexdigest())
print("Static build files match public", len(public))
for f in dist.rglob("*.css"):
    for url in re.findall("url\\(([^)]+)", f.read_text()):
        key = url.strip(" \"'")
        if not key.startswith("data:"):
            assert (dist / key.lstrip("/")).is_file(), key
print("Local CSS URLs verified")
code = [p for p in Path("src").rglob("*") if p.suffix in [".tsx", ".ts"]]
for pattern in [
    "dangerouslySetInnerHTML",
    "document.write(",
    "eval(",
    "new Function(",
    "sendBeacon(",
    ".innerHTML =",
]:
    assert not any(pattern in p.read_text() for p in code)
print(
    "No listed unsafe DOM sinks, dynamic execution or beacon calls in",
    len(code),
    "source modules",
)
files = [
    p
    for base in ["dist", "src", "evidence", "research", "scripts", "tests", "public"]
    for p in Path(base).rglob("*")
    if p.suffix
    in [".json", ".html", ".ts", ".js", ".tsx", ".mjs", ".css", ".md", ".txt", ".py"]
]
tokens = re.compile(
    rb"-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|AKIA[A-Z0-9]{16}|ghp_[a-zA-Z0-9]{36}|sk-[a-zA-Z0-9]{40}"
)
for p in files:
    assert not tokens.search(p.read_bytes()), p.name
print("Common secret signatures absent in", len(files), "text files")
