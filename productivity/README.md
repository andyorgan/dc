# DC V4.3 Productivity & Reliability — R1–R5 candidate

This is an isolated operator-side implementation, NOT a new runtime release.
Existing V4.2 fleet acceptance remains unchanged. R6 is out of scope.

| Stage | Candidate delivered | Remaining live acceptance |
|---|---|---|
| R1 | Common capability view, separates advertised/enrolled/accepted | Mac approved browser integration; Windows signed browser plan real UAT |
| R2 | Exact authorized device/profile/tab/origin selection; ambiguity denied | Trusted browser catalog integration and locally approved session access; no attachment to daily Chrome in this candidate |
| R3 | Self-hosted first, one independently permitted official read-only fallback for definite transport failure | Adapter integration with actual connectors and normalized error receipts; no automatic replay of writes |
| R4 | Exclusive write-ahead task claims, persisted receipt identity, original receipt reconciliation | Wire into actual long tasks, test interrupted transfers and cross-process concurrency/recovery |
| R5 | Freshness and distinct reachability/basic execution/attestation; authorization remains separate | Trusted runtime health input and scope policy integration; no new local privileges |

Run: node --test productivity/*.test.mjs

## Integration boundary
The host supplies trusted connector adapters, exact authorization checks, a
locally approved browser catalog and independently validated receipts/health.
Caller-provided metadata must never be treated as authorization. Browser
eligibility is not enrollment. No raw CDP attachment, profile scraping, cookie
access, automatic consent, cross-device credential copying, or permission bypass.
The existing historical Windows runtime intentionally launches an isolated
approved profile and restricts eligible devices. Simply adding Mac IDs is not
a valid Mac implementation. A supported locally authorized Mac integration
and a real signed browser plan must be reviewed separately.

R3 fallback is limited to the explicit read-tool allowlist and both channels'
independent authorization for the exact request. Timeout and generic failed
requests are ambiguous: inspect the original receipt, not another execution.
The candidate does not grant authorization or automatically execute commands.

R4 journal is intended for a private trusted local directory. Its durable
exclusive claim prevents automatic duplicate submission for a task ID; a
crash before receipt remains UNKNOWN. The caller must enforce binding
identity and reconcile with authoritative device state. No file transfer,
background scheduler or production dispatcher has been added. Files contain
only task binding digest and receipt identifiers, not commands or payloads.
A journal is not a distributed lock or power-loss durability guarantee.

R5 READY_ATTESTED means a fresh basic command result and attestation supplied
by the trusted caller, not full browser or recovery UAT. Those flags remain
separate. No health claim is made from merely listed devices.

No active Chrome, devices, endpoints, production services or existing
permissions are changed. Installation and runtime integration require
separate reviewed authorization under AGENTS.md.
