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
