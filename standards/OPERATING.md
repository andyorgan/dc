# Operating and acceptance standard

For each channel, record exact release, installation source, launch mechanism, user identity/permission scope, device enrollment state, last successful check, rollback and revocation. A listed Online or reachable status is not a full functionality or health-attestation test.

macOS: use existing reviewed per-user launchd LaunchAgents and watchdog. Windows: use an authorized current-user scheduled task when desktop access is required, at least privilege. Retain the existing service identity when interactive access is not needed. Never silently change privileges.

Recovery: avoid duplicates; bounded retries and backoff; pause on authorization failure; do not restart the opposite channel. A user must explicitly authorize enrollment and any elevated operation. Do not copy persisted sessions between machines. Confirm the application starts without an extra installer/network download.

Acceptance gates:
1. Approved identity and enrollment; official and self-hosted device records independently present.
2. Live hostname/read-only file/allowed command check per channel; signature/attestation where supported.
3. Inspect startup task/LaunchAgent and confirm expected user and paths.
4. Controlled recovery test on a noncritical or explicitly approved device; authorization loss must stop retries. Do not test by disrupting healthy production.
5. Confirm rollback, uninstall/revoke, no credential leakage. Record evidence with time and exact version; release only once all required gates pass.

## V4.2 bounded execution and failure handling (candidate)

Use the formal self-hosted OAuth channel first; the independent official
channel is a fallback for transport failures only, within the same approved scope.
A tool discovery result is capability metadata, not proof of execution.

| Observed state | Required action |
|---|---|
| Transport unreachable / PARITY_AGENT_UNREACHABLE | Refresh device state; at most one retry of a known read-only operation. If still unavailable, use an independently authorized channel for that same read-only task. |
| Unsupported or undiscovered tool | Refresh effective tool list once; use an existing permitted tool; no invented capability. |
| Timeout / pending / running | Query the original PID or request ID once, then inspect actual state if needed. No automatic replay of a side-effecting operation. |
| OPERATOR_TOOL_DENIED / explicit permission denial / 0x80070005 | Stop that operation; record the denial and require the appropriate existing authorization. No fallback to circumvent it. |
| AUTH_REQUIRED / invalid token | Safe hold; use normal authorized reconnection; no credential transfer or automatic authorization loops. |
| Unclassified / ambiguous result | UNKNOWN; reconcile actual state before any new operation. |

The retry ceiling above is an operator procedure, not a claim that the
production runtime implements that counter. A hostname receipt proves basic
execution only, not signed health, recovery, browser operation, or sustained uptime.
See the [V4.2 first audit](../evidence/2026-12-08-v42-r1-r2.md).
