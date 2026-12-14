# Native MCP V1 — 2026-12-14 production acceptance

This record supersedes the candidate status in RELEASE-V1.md and the older offline README. The deployment is scoped to the authenticated Owner and ADOT-001. It adds three read-only tools. No dispatch, push, new model identification or Callback ledger changes.

The active launch agent uses a separate release based on 689d0889. The service launcher imports candidate-http.mjs, retaining the original signed-agent, reachability and browser dependencies. The build uses the pinned A4 HTTP runtime and an optional local release probe. For the instrumented variant only, replace the generated import of attach with checkedAttach as attach from ./verify.mjs. The verification shim was archived byte-for-byte in 9f5d44b. Its verify-once marker has been retired. No grant, secret or service configuration is tracked here.

The existing verified OAuth operator matched the current signed-in call audit and the private grant. Grant expiration is 2027-01-13 05:49:23 UTC. Renew via authorized service administration, keeping the same project handle and verified Owner, or let access expire. Never infer the identity from task text. A client tool refresh was required after activation. Refresh the app tool catalog after grant changes.

- Launchd preflight, SDK and HTTP rollback checks passed. Active health 200 and anonymous OAuth 401. A DC call was interrupted during cutover and recovered.
- Production Owner probe returned nine records and denied ADOT-002. Ordinary Chat A called get, B called list and events. Both matched ADOT-001 / DC-S7-Q72M, issue 16, event 7688282807. Server recorded all three calls. UI_ONLY_UNVERIFIED describes the underlying Dot reply.
- 007 desktop plan discovery intact. Both scheduled jobs exited 0. No Chrome restart or timer change.
- Both previous and new launchers passed health 200 and unauthenticated 401 on isolated ephemeral listeners. Grant withdrawal restored the four-tool baseline in isolated testing. No second production outage was induced. The saved previous launch configuration remains on the service host. For emergency rollback use the service-local switch.restore() from the approved release directory under independent supervision, verify health and permissions, then refresh discovery.
