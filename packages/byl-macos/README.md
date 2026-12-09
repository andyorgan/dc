# Self-hosted BYL DC / macOS — source reference only, RELEASE BLOCKED

The US Mac agent source is tracked at 19a6efb7dfca1fd9fb18d46e0eaa7bac9cf9af23, scripts/byl-remote-mcp/dc-agent-macos.mjs, SHA256 6fb0512be58a932b8b44697ef44f7b6c2d4a58dcf917d887dd51780a4d66b0a0. China Mac uses a different dc-agent.mjs. US formal OAuth gateway release is dc-interactive-unified-023be82; it is a server component, not a client installer.

The US source has machine-specific SDK/CLI paths and expects approved gateway peer/public-key configuration. Do not execute it as a new-device package. No runtime configuration, key, device identity, raw plist, or gateway credentials are included.

Release gates: reconcile approved client baseline across Mac variants; import reviewed portable source and dependency lock; identify existing trusted enrollment/provisioning workflow and signed release; generate new local device identity using that workflow; verify scoped signed requests, local authorization, launchd, revocation and rollback on a fresh authorized test target. Do not deploy a gateway on a new client or reuse another device's credentials. Until these gates are met, no executable install command is approved.

## Canonical portable source located (2026-12-09)

- Repository: beyourlovercom/aicontrolcenter, exact main commit 2e5ef4693885dc1529e21eaac45496ed0dcd63a4.
- Source: scripts/byl-remote-mcp/agent-release-v1/{agent-core.mjs,agent-entry.mjs,browser-approved-agent-relay.mjs}; dependency manifests scripts/byl-remote-mcp/{package.json,package-lock.json}.
- Five Git blob identities verified against the exact GitHub commit; isolated npm ci --ignore-scripts --omit=dev and existing core/integration suite passed 15/15 on US Mac. Synthetic MCP child and keys only; not a new-device OAuth test or Windows execution.
- Canonical release contract: docs/60_Operations/work-packages/AICC-DC-AGENT-RUNNABLE-SOURCE-V1-WP.md. Existing workflow .github/workflows/dc-agent-runnable-source-v1.yml issues source-only attestations, not deployment permission. Historical workflow_dispatch run 38894328496 succeeded on 78eec45b54fdb830ac7cca68793158e0fd6270c1; current artifact list is empty. No current signed artifact available from that run.
- Attempted existing source-bundle generator invocation was blocked by the tool safety check. No retry, alternative route, source package export or live enrollment attempted. Source-only test success does not clear this gate. A trusted release owner must separately establish the approved artifact, enrollment/rollback evidence and exact deployment authorization before activation.
