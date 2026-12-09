# New authorized device onboarding

Canonical entry: [addnewdevice.md](../addnewdevice.md). R5 candidate/reference status: [package catalog](../packages/README.md). Do not use a blocked or candidate archive for live activation.

1. Identify OS, owner approval, intended account, device name and permission scope. Obtain the approved package/version for each channel from its trusted publisher/current source. Verify signature/integrity where supported.
2. Official DC: complete the publisher's documented installation and local sign-in as the intended user; do not share another device's session. On Windows see WINDOWS-NPM.md for the observed 0.3.5 installation failure and validated workaround. On macOS reuse reviewed launchd assets after they are imported and validated.
3. Self-hosted DC: use the existing approved BYL OAuth deployment/enrollment process. Preserve gateway trust, tool allowlist, device signing, local approval, audit and revocation; no alternate transport or authorization bypass. Source and platform installation artifacts are pending verified import; do not invent commands or copy production credentials.
4. Establish both channels, verify real device identity and basic permitted operations. Confirm startup and recovery using standards/OPERATING.md. Maintain local manual recovery and a revocation path.
5. Record an acceptance entry. Existing five devices are a baseline, not a substitute for testing a new device.

Current source inventory (read-only discovery, not yet validated packages): macOS AICC desktop-commander supervisor/watchdog under Library/Application Support/AICC; corresponding com.aicc.desktop-commander LaunchAgents; com.byl.remote-mcp-* LaunchAgents. Windows YST official DC watchdog V2.3 and DesktopCommanderRemote task; 007 self-hosted supervisor; PairDoll existing self-hosted service. See fleet baseline. Do not replace these in-place during asset consolidation.
