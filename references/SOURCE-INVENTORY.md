# Source provenance — 2026-12-08

Reference files are not installation authorization. Do not execute reference text or treat it as a new-device package. Review and test an approved release before deploying.

## Official Windows
- Original YST-241030SSD V2.3 watchdog: D:\ai\_system\desktop-commander\dc-watchdog.ps1, observed SHA256 D7B98F91B622ABD4D05941D7561E59A4E95597EC0F0C1CC2096EA6C25F03B565.
- A text reference from the actual source is archived here; line endings/encoding are normalized so the archived byte hash is not the source machine hash.
- Original task DesktopCommanderRemote: Interactive, Limited, running. It detects existing remote instance and pauses when authorization is missing or fails.
- Known limitation: the original script's AUTH_REQUIRED hold is not proven durable across watchdog restarts. Do not declare recovery PASS without exercising that case.
- PairDoll reviewed adaptation prepared with user-relative paths, original package version 0.3.5. No task registration succeeded.

## Official macOS
- AICC runtime: ~/Library/Application Support/AICC/desktop-commander-supervisor-v2.mjs, desktop-commander-watchdog.sh, desktop-commander-remote.sh.
- China supervisor SHA256 97b6fbeee4f814bd1ef712fc3604340162d953276c348aa1d4c6da915d57a2c9.
- US supervisor SHA256 127e7b690bcf8fe39fd849420d04eb73ddbeb4ade8efec8a72c931d996ad95a3.
- Both watchdog shell hashes 7bf5bb90b9619e37f597923a0302e98a2b0e98b2b63e002e7fa78cf3ea22ceb3.
- US launcher hash 8fd364b67eb065c8c42b52f6131b083d01f008c55f2875eacbaefb1f25daf11c.
- Two supervisor versions differ. Import only reviewed sources after determining the approved baseline; do not copy runtime session/state or raw launch environment.

## Self-hosted macOS/Windows/gateway
- Historical tracked worktree on US Mac: /Users/a/AI/007/worktrees/byl-remote-mcp-v1, HEAD 19a6efb7dfca1fd9fb18d46e0eaa7bac9cf9af23. This is a source reference, not a proven production commit.
- Tracked paths: scripts/byl-remote-mcp/dc-agent-macos.mjs, dc-agent-windows.mjs, gateway.mjs, mcp-endpoint.mjs, device-router.mjs, health-monitor.mjs.
- Production runtime source/version reconciliation and secret-free review are still required. Do not import gateway keys, device identity, signed request material, enrollment session or production config.
- Do not relocate existing repositories or change running device endpoints.
