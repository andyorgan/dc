# Add New Device — Andy DC Infrastructure Standard V1.0

**Canonical entry point:** `andyorgan/dc/addnewdevice.md`  
**Status:** V4.2 existing-fleet stage accepted; R5 release candidates and reference bundles remain unapproved for fresh-device installation. Fresh-device acceptance deferred to a separate on-demand delivery task. Updated 2026-12-09. See [closure record](evidence/2026-12-09-v42-closure.md) and [R5 package catalog](packages/README.md).

## 0. Start here

All future DC updates and optimizations belong in `andyorgan/dc`; follow [AGENTS.md](AGENTS.md). Existing source repositories and running deployments are not automatically migrated.

For every new company-owned or expressly authorized Mac or Windows device, read this file first, then [AGENTS.md](AGENTS.md). Use existing approved packages and procedures. Do not rebuild DC, move existing repositories, or modify a working device just to standardize versions.

Goal: independent official DC and self-hosted BYL DC, one local enrollment per channel, startup under the approved OS identity, bounded recovery, and verification of both channels. A device must be powered, connected and have the necessary user session; permanent online is not an uninterrupted uptime guarantee.

Suggested task instruction:

> 按照 andyorgan/dc 的 addnewdevice.md 接入当前新设备，复用现有官方 DC 和自建 DC 成熟方案，完成本机授权、登录自动启动、异常恢复及双通道真实验收；不重复开发，不扩大权限，不重启现有正常设备。未验证的步骤不得标记 PASS。

## 1. Read-only preflight

Windows PowerShell:

```powershell
whoami
hostname
node --version
npm.cmd --version
Get-Command desktop-commander.cmd -ErrorAction SilentlyContinue
Get-ScheduledTask | Where-Object { $_.TaskName -match 'Desktop.?Commander|DC.?Watchdog|DC.?Supervisor' } | Select-Object TaskName,State
```

macOS Terminal:

```sh
whoami
hostname
uname -m
node --version
npm --version
command -v desktop-commander
ls "$HOME/Library/LaunchAgents" | grep -Ei 'desktop.commander|remote-mcp'
```

Confirm OS, device name, intended local user, network and package provenance. If already working, skip installation. Never copy another computer's device session, tokens or private keys.

## 2. Official DC — Windows

Known successful PairDoll recovery: Desktop Commander 0.3.5 was installed locally instead of relying on repeated temporary npx installations. On the intended user's local PowerShell, after confirming no conflicting installation is still running:

```powershell
$env:PUPPETEER_SKIP_DOWNLOAD = "true"
$env:npm_config_cache = "$env:LOCALAPPDATA\npm-cache-dc-clean"
npm.cmd install -g @wonderwhy-er/desktop-commander@0.3.5 --no-audit --no-fund --foreground-scripts
```

Use the currently approved version; 0.3.5 is the recorded working baseline, not a promise that it is always the latest. The Puppeteer variable skips extra browser downloads, not authorization. Browser-dependent features still require testing with a compatible browser.

After successful installation:

```powershell
& "$env:APPDATA\npm\desktop-commander.cmd" remote --persist-session
```

Complete the publisher's local device sign-in/approval if prompted. Confirm the new device appears Online in the official device list, then verify its actual hostname through a permitted read-only command. If the launcher is not present at this location, inspect the actual npm prefix and approved installation rather than guessing.

For EBUSY, EPERM, install spinner or Puppeteer postinstall problems, use [WINDOWS-NPM.md](runbooks/WINDOWS-NPM.md). Do not terminate all Node processes, disable Defender, or bypass execution policy.

Read-only installation log lookup (no extra npm command to generate a misleading log):

```powershell
$dirs = @("$env:LOCALAPPDATA\npm-cache\_logs", "$env:LOCALAPPDATA\npm-cache-dc-clean\_logs")
$log = Get-ChildItem -Path $dirs -Filter "*debug*.log" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Where-Object { Select-String -Path $_.FullName -Pattern "verbose title npm (install|exec)" -Quiet } |
    Select-Object -First 1
if ($log) { $log.FullName; Get-Content $log.FullName -Tail 60 }
```

Review logs locally and redact credentials before sharing.

## 3. Official DC — macOS

Use the publisher's documented installation for the intended local user. Existing Mac baseline is 0.2.51; do not assume Windows 0.3.5 is the approved Mac release. Complete publisher enrollment and verify official Online plus real hostname. The R5 macOS candidate is in [packages/official-macos](packages/official-macos/README.md). Source syntax and isolated persistent-hold checks are recorded; activation remains gated.

Existing Mac source and launchd references are recorded in [SOURCE-INVENTORY.md](references/SOURCE-INVENTORY.md). The two production supervisors differ in hash; do not overwrite either with the other.

Read-only checks on an existing Mac:

```sh
for label in com.aicc.desktop-commander-remote com.aicc.desktop-commander-watchdog; do
  printf '%s: ' "$label"
  launchctl print "gui/$(id -u)/$label" 2>/dev/null | awk '/state =/{print;exit}'
done
```

A periodic watchdog may be idle at the instant of inspection. Check its schedule and approved recovery evidence rather than restarting it automatically.

## 4. Self-hosted BYL DC — Windows and macOS

Reuse the existing formal BYL OAuth MCP deployment/enrollment workflow and approved platform packages. Do not create a replacement authorization protocol, transfer keys between devices, expand tool permissions, or enroll without the local owner's approval.

The historical source paths and commit reference are in [SOURCE-INVENTORY.md](references/SOURCE-INVENTORY.md). The canonical portable Agent source was located in beyourlovercom/aicontrolcenter and isolated tests passed 15/15. The current approved signed artifact and exact clean-device enrollment/rollback procedure are still unverified. The source-bundle generator invocation was blocked by the tool safety check; do not retry by another route. See [R5 follow-up](evidence/2026-12-09-r5-followup.md). This is a release blocker, not a reason to run unverified commands.

After authorized enrollment, check registration and a real permitted hostname/read-only operation via formal OAuth. Record device identity, allowed tool scope, signature/attestation result where supported, and revocation path. The official and self-hosted connections must remain independent.

## 5. Always-on setup

- Windows: original YST official DC uses the V2.3 watchdog and current-user Interactive/Limited scheduled task. [Original reference](references/official/windows/dc-watchdog-v2.3.reference.txt) is source evidence, not an executable installer. Use a reviewed, approved copy with local user paths. Keep one remote instance, preserve session, and pause on authorization failure. R4 later completed locally authorized task registration on PairDoll and 007, and YST V4.2 activation. The prior denial was resolved by the local owner, not bypassed. See [R4 evidence](evidence/2026-12-08-r4-macos-recovery.md).
- macOS: reuse the existing reviewed per-user launchd supervisor/watchdog mechanism after the approved sources are reconciled. Preserve current permissions and auth hold. No automatic authorization-window loops.
- Both platforms: confirm expected user, startup target, duplicate protection, bounded recovery, authorization hold, rollback and revocation. Test recovery only on an approved test environment or in an agreed maintenance window. No healthy production device restart.

## 6. Acceptance and handover

Follow [NEW-DEVICE-CHECKLIST.md](runbooks/NEW-DEVICE-CHECKLIST.md) and [OPERATING.md](standards/OPERATING.md).

- [ ] Official DC Online and actual authorized hostname/file read check passed.
- [ ] Self-hosted DC reachable and actual authorized hostname/file read check passed.
- [ ] Local authorization and identity correct; security boundaries preserved.
- [ ] Login startup and bounded recovery verified; no repeated instances or automatic reauthorization.
- [ ] Rollback/uninstall/revocation verified; acceptance evidence committed without secrets.

Record the date, exact versions and observed results. Online/reachable alone is not full PASS. Current fleet evidence: [2026-12-08](evidence/2026-12-08-r3-r6.md).

**Release status:** this file is the permanent entry point. R4 existing fleet deployment gates are recorded; no forced reboot test. R5 official Mac and Windows candidate sources are in packages/, with separate blocked self-hosted source references. Do not install a candidate or reference bundle as an approved release. Complete the release gates in the catalog before fresh-device activation. Existing fleet uptime does not establish fresh-device PASS.
