# V4.3 Existing Fleet Upgrade — scope and release decision
Date: 2026-12-09
Owner accepted existing five-device upgrade scope; generic new-device installer
development is deferred. This scope decision does not waive existing local
authorization, trusted release, rollback, or runtime identity gates.

## Scope
China Mac, US Mac mini, YST Windows, 007 Windows, PairDoll Windows.
Keep independent official and self-hosted channels, existing identities and
authorization boundaries. Preserve Chrome and its login sessions.
Keep official v0.3.5 source pin and existing BYL extensions.
No additional browser/maintenance protocol or Linux deployment.
Linux upstream failures remain recorded; no claim of full green upstream CI.

## Existing maintenance decision
V4.2 accepted current startup/supervisor/watchdog operation, not a complete
upgrade or rollback interface. Prior Current User Maintenance V1.0 was
deferred, not an accepted production engine updater. Do not use watchdog,
general process execution, or browser access to substitute for a blocked
release workflow or missing service-manager permission.
Historical AICC release contracts reviewed at 2e5ef4693885dc1529e21eaac45496ed0dcd63a4:
AICC-DC-AGENT-ONLY-RECOVERY-EVIDENCE-V1-WP.md and
AICC-DC-AGENT-VERSIONED-RELEASE-V1-WP.md. Their gates distinguish source
attestation, running bytes, independent recovery and operator authorization.
Evidence workflow 38900038769 and versioned release workflow 38878602796
passed code tests, not actual recovery. Do not invent issuer keys or receipts,
relax legacy deny rules, or use reference bundles as runtime installers.

## Fleet release gate (HOLD)
1. Obtain the actual approved per-device engine-update procedure and exact
   candidate identity from the trusted service manager. Reuse an existing
   supported procedure only if it explicitly covers this operation.
2. Obtain independently verified last-known-good runtime recovery evidence
   before cutover, including a real isolated restore and signed receipts
   meeting the existing release contract.
3. Review exact artifact/target and acquire the scoped installation approval.
4. Choose a single noncritical authorized device with confirmed fallback.
   Validate actual installed/running build, formal OAuth and official
   channel separately; exercise permitted operations and existing Chrome.
5. Roll out remaining four devices only after the actual canary passes.
   Do not restart healthy computers/Chrome, expand rights or silently change
   service identity. Do not replay ambiguous writes.

## Outcome
PR #2 remains candidate; generic new-device packaging deferred, live fleet
deployment BLOCKED on absent approved maintenance release and recovery
evidence. V4.2 remains in service. No new executable installer or authority
created. Repeated PASS or another source-only test is not a release receipt.
