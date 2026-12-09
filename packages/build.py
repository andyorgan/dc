#!/usr/bin/env python3
"""Reproducible, allowlisted review archives; never installs or enrolls."""
from pathlib import Path
import hashlib, json, zipfile
root = Path(__file__).resolve().parent
out = root.parent / "dist" / "r5"
out.mkdir(parents=True, exist_ok=True)
tracks = {
    "official-macos": ["README.md", "manifest.json", "supervisor.mjs", "watchdog.sh", "package.json", "package-lock.json", "render-launchagents.py"],
    "official-windows": ["README.md", "manifest.json", "watchdog.ps1"],
    "byl-macos": ["README.md", "manifest.json"],
    "byl-windows": ["README.md", "manifest.json"],
}
def digest(data):
    return hashlib.sha256(data).hexdigest()
def write(z, name, data):
    info = zipfile.ZipInfo(name, (2026, 12, 9, 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
sums = []
for track, names in tracks.items():
    folder = root / track
    manifest = json.loads((folder / "manifest.json").read_text())
    assert manifest["production_approved"] is False
    label = "REFERENCE-ONLY" if manifest["status"] == "BLOCKED_REFERENCE_ONLY" else "CANDIDATE"
    target = out / f"BYL-DC-V4.2-R5-{track}-{label}.zip"
    files = {name: (folder / name).read_bytes() for name in sorted(names)}
    checks = "".join(f"{digest(data)}  {name}\n" for name, data in files.items()).encode()
    with zipfile.ZipFile(target, "w") as z:
        for name, data in files.items():
            write(z, name, data)
        write(z, "SHA256SUMS", checks)
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        assert set(z.namelist()) == set(files) | {"SHA256SUMS"}
        for name, data in files.items():
            assert z.read(name) == data
    sums.append(f"{digest(target.read_bytes())}  {target.name}\n")
(out / "SHA256SUMS").write_text("".join(sums))
print("4 review archives verified (2 candidate, 2 reference-only); no release approval")
