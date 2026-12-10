# Maintenance Updater V1.0 — M1–M5 acceptance contract
Scope: existing fleet only. No executable installer, service mutation, privilege
expansion, remote update endpoint or publisher key enrollment in this PR.
Do not use it to substitute for a previously blocked release workflow.

M1: use approved local service management only. macOS existing per-user
LaunchAgents; Windows existing authorized scheduled tasks / service identity.
These are existing startup mechanisms, not approved version-switch APIs.
Formal OAuth currently advertises no dedicated maintenance interface.
Official DC remains independent. Preserve Chrome and user identity.

M2: immutable reviewed candidate identity, publisher verification, target OS
and device binding, dependency lock, unchanged permissions, and independently
verified restorable old runtime before any activation. A Git pin, digest or
fixture check alone is not publisher authorization. The current isolated
rehearsal checks source pins, synthetic old entry/config hashes and scoped
read behavior only. Real signed receipt and baseline evidence are missing.

M3: isolated native rehearsal: old version starts and reads fixture; candidate
starts in independent synthetic configuration; both reject an out-of-scope
synthetic file; acceptance mismatch selects the old-version smoke branch.
This is NOT a production updater or automatic service rollback. For actual
service maintenance require one approved transaction, no replay on ambiguity,
preserved recovery and separate old/new running identity receipts.

M4: hosted macOS and Windows test only. No local permissions are enrolled or
changed. Previous Windows rehearsal passed. macOS old source read failed;
canonical temp path change then encountered ripgrep HTTP 403 at npm ci.
Align job-scoped read-only GitHub token with upstream official CI instructions
for public dependency downloads. No deployment/signature step added.

M5: HOLD. Existing fleet scope accepted, but no approved production maintenance
package/interface or independently validated old BYL recovery receipt. Need
these via the established trusted service-management process. No canary
installation command approved; do not replace active Agent via shell/watchdog
or transfer credentials. Select a noncritical device only after gates pass.
See parity/EXISTING-FLEET-UPGRADE.md and existing historical release contract.
