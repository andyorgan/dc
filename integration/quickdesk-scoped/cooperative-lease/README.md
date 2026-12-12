# QuickDesk V1.1 — cooperative desktop lease candidate

Status: REVIEW CANDIDATE, not deployed. Windows 007 only. The existing V1.0 administrator coordination and native confirmation rules remain authoritative. No new authorization, control endpoint, browser profile, persistent grant, or change to a running service.

## Scope

All participating interactive UAT callers must take the same session-local named Windows mutex before observing or sending input. One holder covers the complete operation and receipt. A competing holder fails immediately; no queued action replay. An abandoned mutex fails closed and requires a fresh, reviewed operation. Use the same thread for acquire/release and do not spawn detached actions. Release in finally. Manual mouse/keyboard, other desktop clients, and callers not using this module are NOT excluded. No global exclusive-control claim is justified by this candidate.

`Invoke-QdUatLease` is a local coordination helper for an already-approved synchronous test body. It is not a remote tool, sandbox, permission evaluator, or authorization grant. It may not be used to retry denied or expired operations. A body must finish all work before returning. Existing host confirmation and signed-plan requirements remain unchanged.

`target-review.mjs` is a pure, non-executable review function for trusted observations. It does not retrieve a screen, click, dispatch, authorize, establish freshness itself, or protect against changes between observation and input. The caller must independently verify a fresh exact window/selected-tab identity, origin, folder and target, and check postconditions. A mismatch stops the chain, not auto-recovery or alternate execution. A successful review is never authorization.

## Acceptance

- R1 live synthetic calibration: DC process 55560, two mouse points (508,318) and (1208,728) both exact, one actual click per point; 1920x1080 at 96 DPI.
- R2 same process: second participating process rejected; process 46724 verified lock release/reacquisition, fixture cleanup, no temporary QuickDesk MCP process, running service, original local fixture unchanged.
- R3 candidate coordination helper plus cross-process contention/exception tests. Must be reviewed and verified; no runtime installation.
- R4 pure target review tests; real continuous browser chain remains unverified. Prior chain process 12832 verified KodBox origin, then stopped on WRONG_ORIGIN_PATH after a directory click; process 66624 confirmed the target tab was no longer selected. Do not infer the cause or treat a mutex as prevention of nonparticipating interference.
- R5 existing isolated My Files fixture: qd202612127f3b/qd202612127f3b.txt, 23 bytes; server row independently read back, local V1 SHA256 23b28cc455f81c9891fccdada7b738782196168c32916f657cd33b2a484b95a7. Download hash, modification, same-name replacement and rollback are NOT passed. No real website file replacement. Resume only on a stable authorized desktop, with fresh exact target proof and no conflicting operation. Verify original downloaded bytes, then changed bytes, then restored bytes, and clean up only own fixtures. Stop on any ambiguity or native denial.

Rollback: do not use the candidate; continue the approved V1.0 operating scope. No service restart, trust change, or production installation is part of this PR.
