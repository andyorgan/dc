# Windows official DC npm troubleshooting — observed 2026-12-08

PairDoll Windows: repeated npx installation hit EBUSY rename / EPERM cleanup. The actual installation log showed @wonderwhy-er/desktop-commander@0.3.5 postinstall exit 0 while puppeteer@26.0.0 postinstall node install.mjs had not completed. Deprecated warnings are not fatal. npm config get cache itself creates a new log, so filter by actual install/exec logs.

The owner reported success after following the pinned 0.3.5 local installation procedure with Puppeteer browser download skipped. Official device list independently confirmed 0.3.5 Online and the global launcher was found. Do not treat all browser-dependent features as tested: a compatible existing Chrome path may need configuration. Before installation, end only the intended installer and verify no conflicting installer remains; do not kill all Node processes or modify Windows ACLs/Defender.

Owner-approved local installation in the intended user's PowerShell, not a service identity:
```powershell
$env:PUPPETEER_SKIP_DOWNLOAD = "true"
$env:npm_config_cache = "$env:LOCALAPPDATA\npm-cache-dc-clean"
npm.cmd install -g @wonderwhy-er/desktop-commander@0.3.5 --no-audit --no-fund --foreground-scripts
```
Then use the publisher's remote command and complete local authorization if required. The observed installed launcher is %APPDATA%\npm\desktop-commander.cmd. Do not overwrite existing session records. Validate the installed version and official device list.

Permanent-online reference: YST-241030SSD uses the V2.3 watchdog at D:\ai\_system\desktop-commander\dc-watchdog.ps1 with the DesktopCommanderRemote interactive Limited task. It checks for duplicate remote processes, persisted-session presence and auth failure hold. R4 later activated the PairDoll and 007 tasks through local owner approval and updated YST. See the R4 evidence and R5 candidate catalog; no fresh-device/reboot acceptance is implied. Do not register an executable task from a shared writable directory; review source and install in a controlled user-owned location first.
