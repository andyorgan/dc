# Self-hosted BYL DC / Windows — source reference only, RELEASE BLOCKED

007 production root: C:/ProgramData/BYL/007windows-dc. Current agent imports an approved browser relay and depends on a device-specific companion path. Supervisor and watchdog are device-specific and observed NotSigned (PowerShell Authenticode). This is distinct from the signed browser companion component. Do not copy production root, task XML, logs, configuration, or user-state.

Existing source archive: releases/interactive-desktop-7de2df6/agent-source.zip, SHA256 9B2977057651A2E5222B004D577DD069AB46D7D4D75DC83B48D5306522690698. Contains agent-entry.mjs, agent-core.mjs, browser-approved-agent-relay.mjs, package.json, BrowserCompanion.V1.cs; not a complete fresh-device installer. The later unified-sign-023be82 directory contains the companion binary, public certificate and signing verification record. Neither proves a portable signed installer.

Current observed hashes:
- dc-agent.mjs B77C35893FCEB08C23B884269B3A42782C530F7966776796235C033931C45F48
- supervisor-v2.ps1 759C58F61B1462FA92E1D7A52FC6E92FC8751A0B8E886E8A8D6171615BECF9B8
- watchdog-v2.ps1 022CF9490FCBD5DF34CD251F709FBA6A0141508AA1AF0144A2317AE9B01FD571
- start-dc-agent.ps1 AC46EE11FB969F2DCF8AF2CA4ED61C21506D30E4045515D9426D643C99E3435F

Release gates: locate the approved complete client release and enrollment workflow, reconcile current-user paths and dependency lock, verify publisher signatures/trust and allowed tool scope, enroll a new identity locally, verify signed requests, scheduled task, rollback and revocation. No new authorization protocol, credential transfer, or gateway changes. No executable install command is approved.

## Canonical portable source located (2026-12-09)

- Repository: beyourlovercom/aicontrolcenter, exact main commit 2e5ef4693885dc1529e21eaac45496ed0dcd63a4.
- Source: scripts/byl-remote-mcp/agent-release-v1/{agent-core.mjs,agent-entry.mjs,browser-approved-agent-relay.mjs}; dependency manifests scripts/byl-remote-mcp/{package.json,package-lock.json}.
- Five Git blob identities verified against the exact GitHub commit; isolated npm ci --ignore-scripts --omit=dev and existing core/integration suite passed 15/15 on US Mac. Synthetic MCP child and keys only; not a new-device OAuth test or Windows execution.
- Canonical release contract: docs/60_Operations/work-packages/AICC-DC-AGENT-RUNNABLE-SOURCE-V1-WP.md. Existing workflow .github/workflows/dc-agent-runnable-source-v1.yml issues source-only attestations, not deployment permission. Historical workflow_dispatch run 38894328496 succeeded on 78eec45b54fdb830ac7cca68793158e0fd6270c1; current artifact list is empty. No current signed artifact available from that run.
- Attempted existing source-bundle generator invocation was blocked by the tool safety check. No retry, alternative route, source package export or live enrollment attempted. Source-only test success does not clear this gate. A trusted release owner must separately establish the approved artifact, enrollment/rollback evidence and exact deployment authorization before activation.
