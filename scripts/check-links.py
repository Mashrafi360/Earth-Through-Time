from concurrent.futures import ThreadPoolExecutor
import subprocess, json, urllib.parse, time, collections

from pathlib import Path
import re
refs = list(json.load(open("research/references.json")).values())
for source in Path("src").rglob("*.tsx"):
    refs.extend(re.findall(r'href="(https://[^"]+)"',source.read_text()))
for slug in re.findall(r"^  [0-9]+: '([a-z-]+)',",Path("src/data/names.ts").read_text(),re.M):
    refs.append("https://history.state.gov/countries/"+slug)
refs.append('https://icr.ethz.ch/data/cshapes/cshapes_2.0.tar.gz')

for s in json.load(open("src/discover/stops.json")):
    refs.extend([s.get("relatedSource", ""), s.get("ref", "")])
groups = collections.defaultdict(set)
for u in refs:
    if u.startswith("https://"):
        groups[urllib.parse.urlparse(u).hostname].add(u)


def probe(xs):
    for u in sorted(xs):
        r = subprocess.run(
            [
                "curl",
                "-L",
                "--max-time",
                "12",
                "-s",
                "-w",
                "%{http_code}",
                "-o",
                "/dev/null",
                u,
            ],
            capture_output=True,
            text=True,
        )
        print(r.stdout, u, flush=True)
        time.sleep(0.35)


with ThreadPoolExecutor(6) as pool:
    list(pool.map(probe, sorted(groups.values(), key=len, reverse=True)))
