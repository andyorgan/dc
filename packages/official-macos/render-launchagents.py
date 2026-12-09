#!/usr/bin/env python3
"""Render review-only launchd plists into a NEW output folder; never load them."""
import argparse, pathlib, plistlib
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--home", required=True, type=pathlib.Path)
parser.add_argument("--node", required=True, type=pathlib.Path)
parser.add_argument("--output", required=True, type=pathlib.Path)
args = parser.parse_args()
for p in (args.home, args.node, args.output):
    if not p.is_absolute() or ".." in p.parts:
        parser.error("absolute paths without parent traversal required")
if args.output.exists() or args.output.is_symlink():
    parser.error("output must not exist")
if args.output == args.home or args.home / "Library" / "LaunchAgents" in (args.output, *args.output.parents):
    parser.error("review output must not be a live LaunchAgents folder")
app = args.home / "Library/Application Support/AICC"
logs = args.home / "Library/Logs/AICC"
args.output.mkdir(mode=0o700)
base = {"RunAtLoad": True, "EnvironmentVariables": {"HOME": str(args.home), "PATH": str(args.node.parent) + ":/usr/bin:/bin:/usr/sbin:/sbin"}}
for label, command, options in [
    ("com.aicc.desktop-commander-remote", [str(args.node), str(app / "desktop-commander-supervisor-v2.mjs")], {"KeepAlive": True}),
    ("com.aicc.desktop-commander-watchdog", ["/bin/zsh", str(app / "desktop-commander-watchdog.sh")], {"StartInterval": 30}),
]:
    config = {**base, **options, "Label": label, "ProgramArguments": command,
              "StandardOutPath": str(logs / (label + ".out.log")),
              "StandardErrorPath": str(logs / (label + ".err.log"))}
    with (args.output / (label + ".plist")).open("xb") as f:
        plistlib.dump(config, f)
print("Review-only plist files rendered; no service loaded.")
