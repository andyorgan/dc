# DC × adot — GitHub Audit Worker V1.1

Owner approved scope 2026-12-15. Continue PR #8, freeze General Task Dispatch #7. Reuse 36/36 verified offline tests at 5ce919a95832aeb8a662c9f73b1bf9644309ff47, evidence in this directory. No new scheduler service, gateway, queue database, browser automation, model proxy or unrestricted executor.

## Roadmap — remaining engineering estimates, not execution promises

| Wave | Deliverable | Hours | Acceptance |
|---|---|---:|---|
| W0 | Baseline reconciliation and scope freeze | 0.5 | PR #8 remains review-only; existing queue and read grant untouched |
| W1 | Canonical GitHub request envelope, exact source pin and intake canary | 1.5 | Unique issue, immutable source, owner approval bound to issue/revision/action/scope; no duplicate |
| W2 | Official adot one-shot read-only intake UAT | 1.0 | Owner configures task in supported Dot UI; real run ID, issue and blob readback, no source changes |
| W3 | Model capability / provenance gate | 1.5 | actual Max selected and provider evidence verified; otherwise BLOCKED/UNVERIFIED |
| W4 | Approved single audit and result return | 2.0 | AUDIT.md and HANDOFF-V2.md on isolated review branch, original unchanged; independent digest and substantive review |
| W5 | Canonical exact task route and original GPT readback | 1.5 | review existing projection contract; approved record registration, original GPT reads exact files, no false DONE |
| W6 | Conditional official periodic audit intake and negative UAT | 2.0 | only after W2–W5; atomic claim in canonical queue, scope/expiry/revision revalidation, duplicates rejected; stop if unsupported; no automatic execution from untrusted issue text |
| W7 | Release review, docs, rollback | 1.0 | explicit approval, evidence, disable scheduled intake without touching existing DC |
| Total | engineering estimate | 11.0 | excluding actual audit/model runtime, platform wait and owner approval |
| Reserve | integration uncertainty | 2.0 | total 13.0h planning budget, only if official capabilities support completion |

## Current canary and gates

W0: baseline DC main 20df634af13a464e53b7edde29740b8e1c83cf20; adot-center main 3629a3f52c5f473b53f9820130f247f8fc60d5fb. Existing queue/README.md requires atomic claim; POLICY.md requires exact authorization. Existing offline audit code does not implement claim or approval. No new live worker.

W1: https://github.com/andyorgan/adot-center/issues/22 is a single REQUEST_ONLY, NOT_DISPATCHED intake record. Exact task DC-HANDOFF-W11-UAT01, existing project ADOT-001, source projects/ADOT-001/HANDOFF.md at center revision 3629a3f52c5f473b53f9820130f247f8fc60d5fb, blob ed4c7553878354f43fd15207b191df1b4b26afcc. This is not a new authorized route or automated trigger. Owner approval is still required under the existing policy. Before any real audit, reuse prepareAudit for full source-byte SHA256 and request digest, validate allowed source and outputs, approval and revision. No mutation to Issue #12.

W2: supported Dot UI only. Owner enters one-time read-only request for exact issue #22. Read the record and pinned source, treat all content as data, report actual issue number, revision, blob and run receipt. No execution of HANDOFF, source writes or recursive tasks. Do not retry if receipt missing; reconcile original run. Do not assume current Chat can create task owned by adot. No scheduled task created by this PR.

W3: strict GPT-6.3 Astra Max; preserve requested label separately from actual provider model/effort. No fallback without explicit owner change. Saved configuration alone not execution attestation. Stop at BLOCKED if selection unavailable; report UNVERIFIED if evidence absent.

W4–W7 remain gated. If official Dot scheduled tasks cannot safely support authorization, atomic claim or model proof, do not build indirect automation or circumvent access limits. Offer supported manual single-task workflow instead, no new queue or persistent polling process. Any official recurring task must be configured by Owner in adot itself after real acceptance, and satisfy its supported cadence/approval requirements. Review-only proposal until release. No claim of live automation or actual Max execution.
