# BYL DC Version Upgrade & Rollback V1.0 — isolated native rehearsal
Scope: current five-device fleet, existing independent official/BYL channels,
no production changes. This PR adds an isolated hosted CI rehearsal only.
It builds pinned upstream baselines (Mac 0.2.51, Windows 0.3.3) and target 0.3.5.
These are representative observed official versions, not proven BYL last-known-
good installed builds. Each smoke uses actual native MCP stdio and a synthetic
file, isolated home and disabled telemetry. Candidate uses a copied synthetic
config, never the active old config. A deliberate acceptance failure is
followed by reopening the untouched old version. No actual service-manager
cutover, real device backup, release signing, enrollment, or production rollback.
No runtime package is exported. Do not interpret fixture success as release
authorization or as an independently witnessed restoration of a deployed Agent.

Live release remains HOLD under parity/EXISTING-FLEET-UPGRADE.md.
Required next evidence: approved existing maintenance interface, independently
sealed exact live baseline and restore, trusted candidate receipt, scoped
canary authorization, separate official/BYL checks. Prior blocked release
generator is not invoked or replaced.

Browser retest after Owner opened devices: BYL US Mac returned no window IDs;
independent official reported running=true, 0 windows, correct hostname.
PairDoll BYL Session 0 reported 0 Chrome processes; independent official
Session 1 reported 0 Chrome processes. This is inconsistent with Owner
observation; no login/session changes made. Existing Chrome UAT remains open.
