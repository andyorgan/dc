# Existing signed Agent + real upstream MCP integration acceptance

Historical references in historical/ are reviewed, unmodified source-only
snapshots from beyourlovercom/aicontrolcenter commit
2e5ef4693885dc1529e21eaac45496ed0dcd63a4, path
scripts/byl-remote-mcp/agent-release-v1. Not a runtime migration.
Blob hashes: agent-core d9dabfb7cb9a3c723d6f650d84b5038425c8cffe;
agent-entry 8e7b7dde6a05e41edbd28c832a4cc5d9b159bffe;
browser-approved-agent-relay b909c7648bbd12a43f88ee0cf4a546f87328dc56.
No production config, session, credential, service installer or key is copied.

The test uses the real built official v0.3.5 MCP server through the existing
Agent's SDK stdio and signed loopback HTTP bridge; synthetic temporary files,
isolated HOME, telemetry disabled in test config, generated ephemeral key.
It checks tool allowlist, native file and process calls, denial and replay.
It does NOT prove actual production OAuth principal, five-device deployment,
browser companion, or permission expansion. No legacy deny rule is changed.
