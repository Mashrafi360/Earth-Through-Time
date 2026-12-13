"""Check bundled font and icon notices and preserve runtime and bundler credits."""

from pathlib import Path

modules = Path("node_modules")
public = Path("public")
for name, credit in [
    ("@fontsource/libre-baskerville", "libre-baskerville-license.txt"),
    ("@fontsource/source-sans-3", "source-sans-license.txt"),
    ("lucide-react", "lucide-license.txt"),
]:
    assert (modules / name / "LICENSE").read_bytes() == (public / credit).read_bytes()
    print("Matching rights text", name)

react = (modules / "react/LICENSE").read_text()
for name in ("react-dom", "scheduler"):
    assert (modules / name / "LICENSE").read_text() == react
vite = (
    (modules / "vite/LICENSE.md")
    .read_text()
    .split("# Licenses of bundled dependencies")[0]
)
roll = (modules / "rolldown/LICENSE").read_text()
text = f"React, React DOM and Scheduler\n\n{react}\n{vite}\nRolldown\n\n{roll}"
assert text.count("Permission is hereby granted") == 3
(public / "runtime-licenses.txt").write_text(text)
print("Bundled credits for React, React DOM, Scheduler, Vite core and Rolldown")
