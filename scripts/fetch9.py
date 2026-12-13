"""Fetch the raw geography and time series into a caller-supplied scratch directory."""

import hashlib
import json
import subprocess
import sys
from pathlib import Path


def fetch(directory):
    directory.mkdir(parents=True, exist_ok=True)
    for registry in ["phase9", "pleiades9"]:
        for name, entry in json.loads(
            Path(f"research/{registry}.json").read_text()
        ).items():
            assert name == Path(name).name and entry["url"].startswith("https://")
            target = directory / name
            if not target.exists():
                subprocess.run(
                    [
                        "curl",
                        "-fsSL",
                        "--max-time",
                        "120",
                        "--retry",
                        "2",
                        "--remove-on-error",
                        "-o",
                        target,
                        entry["url"],
                    ],
                    check=True,
                )
            if hashlib.sha256(target.read_bytes()).hexdigest() != entry["sha256"]:
                raise ValueError(
                    f"Changed edition for {name}. Review before importing."
                )
            print(name, "verified")


if __name__ == "__main__":
    fetch(Path(sys.argv[1]))
