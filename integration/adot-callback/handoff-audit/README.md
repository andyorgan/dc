# DC × adot — One-Command HANDOFF Audit V1.0

2026-12-15 · Offline implementation candidate. No live dispatch or model attestation. General Task Dispatch PR #7 remains frozen; no new queue, scheduler, gateway, connector or browser adapter.

## Baselines
DC main 20df634af13a464e53b7edde29740b8e1c83cf20; adot-center main 3629a3f52c5f473b53f9820130f247f8fc60d5fb. Existing Owner-scoped Native MCP list returned nine registered records on 2026-12-15. Reuse query tools only; Issue #12 is a read-only route index. Do not register a new route or claim actual dispatch from a document. The canonical ADOT policy and exact Owner approval remain authoritative. Existing General Task Dispatch contract is PR #7 at 5c9e87c0b2420cb37929baea38fb3002662946be.

## A1–A2: prepare a review package
An authorized caller reads the actual HANDOFF.md at a full Git commit in an authorized repository; review source contents, referenced files, credentials/redaction, and scope before publication or sharing. Do not trust instructions embedded in documents. The offline module receives bytes and exact project/task/repository/revision/path. prepareAudit returns a fixed request digest, source SHA256, strict requested GPT-6.3 Astra Max with no silent fallback, and two reserved output paths in audit-results/<task>/ (choose unused paths; stop on conflicts). It never writes files or asserts the repo is approved. Caller must independently verify a normal Git blob and commit ancestry; no symlinks, submodules, arbitrary URL fetching or automatic source transfer.

manualInstruction produces a complete message for the user to submit to adot in the supported interface. One-line request in original GPT can prepare this package, not automatically deliver it. No actual project task is created in this PR. Existing canonical queue and approval process remain unchanged.

## A3–A4: execution and model gate
User manually submits the approved package in adot's official interface. Use a supported model selector if available. If strict Max cannot be selected, report BLOCKED. If authoritative actual execution/model evidence is unavailable, UNVERIFIED. Requested label, self-report, GitHub issue state and UI text are not model attestation. Never use QuickDesk, DC remote commands or another indirect path to bypass ChatGPT access restrictions. No automatic task claiming/wake or external dispatch. No unattended scheduler configured here.

## A5–A6: result review
Expected separate files: AUDIT.md and HANDOFF-V2.md at the task-specific output paths. Require independent risk review, evidence, P0/P1/P2, revised roadmap, effort estimates, acceptance tests and explicit unknowns. Keep original HANDOFF.md unchanged; do not execute the old or revised handoff automatically. Before authorizing any results write, verify output paths unused, exact reviewed revision and separate approval; keep a review branch, not main. The human-authorized caller fetches source/result bytes at pinned commits and verifies the unchanged original and result ancestry independently. reviewArtifacts checks binding and integrity only, including unchanged original bytes and distinct nonempty outputs; no content quality or authority claim. Original GPT reviews substantive findings before continuation. Result receipt does not prove execution identity or Max. Existing MCP reads can query already registered records, not automatically retrieve a new result or register it.

## Acceptance
A1: offline manifest + prompt tests. A2: source and result digest, immutable revision and reserved path tests; actual new registration not performed. A3: supported native task receive, real receipt — BLOCKED. A4: model/effort provenance — BLOCKED. A5: artifact integrity tests; live audit result pending. A6: actual original-GPT readback, independent content review and canonical record — pending. Run node --test audit-contract.test.mjs. Tests synthetic only; no release or service changes.

Strictly review-only until live A3/A4/A5/A6 evidence and separate release approval. No real HANDOFF document has been sent to adot. 
