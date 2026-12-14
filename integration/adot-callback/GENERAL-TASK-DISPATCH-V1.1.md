# DC × adot — General Task Dispatch V1.1

Status: DESIGN REVIEW ONLY / TRANSPORT BLOCKED. 2026-12-14.
This is not an executable queue, task submission API, browser adapter, model router, or release approval. No new live task, credential, service change or automation.

## R0 — exact baseline

- DC main 20df634af13a464e53b7edde29740b8e1c83cf20, PR #6 merged. See RELEASE-V1.md and native.mjs: read-only, scoped Owner query candidate. Production OAuth grant, service identity, cutover and ordinary Chat UAT remain release gates. Do not duplicate its existing registration or promote it to a production receipt.
- adot-center main 3629a3f52c5f473b53f9820130f247f8fc60d5fb. PROJECTS.yaml registers only ADOT-001. POLICY.md requires exact revision, owner, issue, action, scope; queue/README.md uses GitHub Issues; integrations/dot/README.md explicitly says external wake/model capability unverified. Issue #12 is a read-only route index, not a queue. PR #7 Callback contract remains separate. GitHub is authoritative; Notion only a projection. Do not add a competing ledger.
- MODELS.md names gpt-6.2-astra[max] as an unverified requested label. Owner now requests Astra 6.3 Max for complex review. Neither label proves availability or actual execution; do not silently map one to the other.
- Official docs, reviewed 2026-12-14:
  https://help.openai.com/en/articles/20001530-getting-started-with-your-dot
  https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email
  https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt
  These describe user-facing Dot chat/task activity, eligible Dot email (Plus coming soon per current help), and model/level selection in Work/Codex. They do not establish an available programmatic Dot dispatch API or actual Max model attestation for this integration. Do not infer access from plan labels.

## R1 — proposed record contract (not a new live schema)

Extend the existing ADOT request record only after schema review and migration acceptance; keep existing issue/revision/authorization/receipt semantics. A proposal must describe these fields, not be treated as an instruction or approval:

| Field | Rule |
|---|---|
| project_id, task_id | Exact registered project and unique task identifier; current ADOT-001 only. |
| target_repository, expected_revision | Explicit reviewed repository and full immutable SHA, not arbitrary URL or a floating branch. |
| purpose, scope, allowed_actions, prohibited_actions | Human-reviewed, minimal bounded task description; no credentials or runtime secrets. |
| requested_model, requested_effort, allow_fallback | Preserve Owner request exactly; strict Max means no fallback. |
| approval_ref | Independent authenticated Owner grant bound to the exact issue, revision, action and scope; caller text cannot grant authority. |
| request_digest | Canonical versioned record digest; scope, model or revision changes invalidate prior approval. |
| record_state | Draft, submitted-for-review, approved-for-scope, cancelled; distinguish record approval from execution. |
| execution_state | NOT_STARTED, UNVERIFIED, BLOCKED, or transport-verified state only when a supported executor exists. |
| actual_model, actual_effort, run_id, evidence_ref | UNVERIFIED unless authenticated provider-origin evidence establishes exact execution, model and level. |
| completion_evidence | Tests, PR SHA and real acceptance distinct from task report. |

Same identifier + identical canonical request: return existing record without duplicate mutation. Same identifier + changed request: conflict, require explicit revision and reapproval. Concurrent claim and recovery must be atomic, separately verified in the canonical existing queue; no shadow ledger. These are acceptance requirements, not implemented guarantees. Existing read grant is not a write grant. No write registration in native.mjs/hook.mjs at this stage.

## R2 — supported execution entry gate: BLOCKED

No verified supported external Dot write/dispatch entry or Max selector for this project. A GitHub issue, Notion row, UI transcript, notification, generated task text or a new MCP tool name is not an execution receipt. Do not create a browser automation relay, hidden endpoint, session transfer, alternate indirect transport, polling executor, or automatic wake workaround. The Owner can enter a reviewed task manually using the supported Dot UI and inspect Activity. Any future programmatic channel requires independent official capability documentation, actual account eligibility, explicit scoped authorization and approved provider test; no substitute model or Work/Codex without Owner approval.

## R3 — model provenance gate: BLOCKED

A requested model or a model's own claim is not authoritative. Distinguish requested model/effort from actual provider-reported model/effort and run identity. No verification source means UNVERIFIED. A different actual model or level must never satisfy strict Max. Do not equate transport acceptance, UI receipt, model attestation or completed business acceptance. Preserve existing source/provenance distinction from native.mjs.

## R4 — result and progress projection proposal

Reuse existing project+task reads after their separate deployment gates. Extend projection only after the canonical ADOT contract is approved and trusted receipt format exists. Task record state, transport receipt, actual model evidence and business verification must remain separate. Existing S7 UI_ONLY_UNVERIFIED receipts stay unverified. Read-only queries never dispatch, retry, advance a record, register a new route or authorize work. Notion projects the record, never approves or triggers production. No automatic callback or scheduler has been implemented.

## Acceptance and release gates

1. R0: baseline and policy reconciliation documented.
2. R1: contract review only; implementation requires compatible canonical queue integration, verified Owner authorization, strict validation, deduplication/concurrency and negative tests.
3. R2: actual supported dispatch channel, independently verified acceptance and scope; presently BLOCKED.
4. R3: authoritative model and run provenance; presently BLOCKED.
5. R4: compatible progress/result evidence contract, positive and negative integration tests with real receipt; presently design only.
6. R5–R7 deferred. Use one real registered complex task only after all prerequisite gates. No false PASS, no release without separate approval and rollback.

Do not merge or deploy this design as an operational change. Existing DC and ADOT repositories, grants, registered routes, service and devices remain unchanged. No task has been sent to adot and no Max run has been verified.
