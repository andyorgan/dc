# Official DC / Windows — R5 candidate, NOT approved for activation

Baseline: 007 Windows pinned 0.3.3 isolated prefix, current-user Interactive/Limited task; PairDoll 0.3.5 global baseline; YST V4.2 watchdog. This candidate uses the 007 user-relative watchdog, normalized to UTF-8/LF. No sessions or logs included.

## Fresh-device procedure
1. Follow ../../addnewdevice.md. Confirm intended local user, Node/npm, existing official DC process and tasks. If already working, stop here; do not reinstall.
2. On the new device only, after local approval, install the 007 baseline in its own prefix:
   ```powershell
   $root = Join-Path $env:LOCALAPPDATA 'BYL-Official-DC-AlwaysOn'
   $env:PUPPETEER_SKIP_DOWNLOAD = 'true'
   $env:npm_config_cache = Join-Path $root 'npm-cache'
   npm.cmd install --prefix (Join-Path $root 'npm-0.3.3') -g @wonderwhy-er/desktop-commander@0.3.3 --no-audit --no-fund --foreground-scripts
   ```
   Confirm launcher at `Join-Path $root "npm-0.3.3/desktop-commander.cmd"` and package version. If missing, stop; no fallback to another user's install.
3. Run `& (Join-Path $root 'npm-0.3.3\desktop-commander.cmd') remote --persist-session` locally. Complete publisher sign-in. Verify Online and actual hostname. Never copy a session from another machine.
4. Copy reviewed watchdog.ps1 into the dedicated user-owned root only after approval. Verify PowerShell syntax and effective policy; do not use Bypass. If blocked, local owner decides whether CurrentUser RemoteSigned is acceptable. Create a uniquely named current-user Interactive/Limited scheduled task with logon trigger, restart settings and no duplicate instance. Use the full script path with -NoProfile -WindowStyle Hidden -File. Register only after the clean-device gate and local consent. Verify the task and one official remote process; do not kill an existing remote.
5. Rollback: disable and unregister only the new task, stop only its own watchdog/child if necessary, retain publisher session until explicit revocation, remove only the new package prefix. AUTH_REQUIRED requires local reauthorization and explicit hold clearance.

The 007 production task is real evidence for the baseline, not a fresh-device test of this archive. The watchdog uses a fixed isolated 0.3.3 path. Do not silently substitute 0.3.5 or upgrade existing devices.
