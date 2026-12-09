# Self-hosted BYL DC / macOS — source reference only, RELEASE BLOCKED

The US Mac agent source is tracked at 19a6efb7dfca1fd9fb18d46e0eaa7bac9cf9af23, scripts/byl-remote-mcp/dc-agent-macos.mjs, SHA256 6fb0512be58a932b8b44697ef44f7b6c2d4a58dcf917d887dd51780a4d66b0a0. China Mac uses a different dc-agent.mjs. US formal OAuth gateway release is dc-interactive-unified-023be82; it is a server component, not a client installer.

The US source has machine-specific SDK/CLI paths and expects approved gateway peer/public-key configuration. Do not execute it as a new-device package. No runtime configuration, key, device identity, raw plist, or gateway credentials are included.

Release gates: reconcile approved client baseline across Mac variants; import reviewed portable source and dependency lock; identify existing trusted enrollment/provisioning workflow and signed release; generate new local device identity using that workflow; verify scoped signed requests, local authorization, launchd, revocation and rollback on a fresh authorized test target. Do not deploy a gateway on a new client or reuse another device's credentials. Until these gates are met, no executable install command is approved.
