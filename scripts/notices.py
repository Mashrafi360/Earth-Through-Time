"""Write the rights text for the typeface and code bundled with the site."""

import sys
from pathlib import Path

modules = Path("node_modules")
react = (modules / "react/LICENSE").read_text()
for name in ("react-dom", "scheduler"):
    assert (modules / name / "LICENSE").read_text() == react
vite = (
    (modules / "vite/LICENSE.md")
    .read_text()
    .split("# Licenses of bundled dependencies")[0]
)
roll = (modules / "rolldown/LICENSE").read_text()
earcut = (modules / "earcut/LICENSE").read_text()
font = (modules / "@fontsource-variable/commissioner/LICENSE").read_text()
text = (
    f"React, React DOM and Scheduler\n\n{react}\nEarcut\n\n{earcut}\n"
    f"Commissioner typeface\n\n{font}\n{vite}\nRolldown\n\n{roll}"
)
out = Path("public/runtime-licenses.txt")
if "--check" in sys.argv:
    assert out.read_text() == text, "Run python3 scripts/notices.py"
    print("Rights text matches the installed packages")
else:
    out.write_text(text)
