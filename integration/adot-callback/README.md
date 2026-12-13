# ADOT-001 C6.4 — scoped query registration candidate

Status: OFFLINE ONLY. Do not deploy or replace existing DC tools. The real gateway's approved source/version and OAuth-to-source binding are not established. Historical source 19a6efb is only a reference; DC canonical main db048ab33b0a421f242294bef21f076dffffa813. Callback dependency: andyorgan/adot-center draft PR #7 HEAD 59d393aab4a216e5b1a25537eb9a32b9aba437d7. No third-party SDK installation.

The module is a narrow MCP registration boundary using an injected SDK server and Zod. The production integration must supply a gateway-owned, request-scoped resolveBinding() backed by independently authenticated subject, approved ADOT-001 source mapping, scoped grant and expiry. Never use a caller-supplied chat URL, UUID, model text or shared OAuth account as proof of the originating chat. If there is no verified binding, register no tools. The private source handle stays inside the service. Recheck authorization before and after the provider call. Expose read-only tools only; never route to arbitrary commands or browser writes.

The injected query provider must use the existing Callback Session/call_tool with the same private source handle and approved ledger on 007windows. It must not initialize a new empty ledger as a fallback, manufacture a receipt, or accept a source override. This candidate deliberately accepts only the existing OFFLINE/UNVERIFIED envelope and rejects false promotion. Test registration uses a fake SDK shape and fixture provider: it is not MCP transport or real authentication acceptance.

Run: node --test register-query.test.mjs

Before release: reconcile actual gateway runtime and SDK; authenticate source bindings, verify revocation, provider isolation and no cross-host bypass; run real scoped MCP tools/list and tools/call in a nonproduction canary; validate credentials and real GitHub/Notion readbacks; keep native Tasks disabled until negotiated and independently verified. Explicit rollout approval and rollback required. No restart, merge, production deployment, or scheduling authorized by this draft.

