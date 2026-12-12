# DC × QuickDesk — Scoped Authorization V1.0

Status: OWNER-ACCEPTED PARALLEL-USE OPERATING STANDARD (2026-12-12). The preflight source remains CANDIDATE / NOT RELEASED AS AN AUTHORIZATION FEATURE / NOT DEPLOYABLE. No runtime hook, installer, persistent grant, or scope enforcement is shipped.

Owner scope update (2026-12-12): [Administrator coordination mode](ADMINISTRATOR-MODE.md) supersedes the proposed separate-account/VM experiment for daily coordination. It does not supersede the non-executable preflight, existing consent, signing, or release gates. No OS-level isolation is claimed. The original low-privilege gates below remain historical requirements for any future release advertised as isolated or auto-authorized.
Canonical repository: `andyorgan/dc`.
Reviewed baseline: main `9f2c6866af8d6dec96adb88a69089119d288fad0`.

## Boundary

Retain existing BYL DC OAuth and local consent/approved signed-plan flow. Do not introduce a new OAuth service, copy device identity or trust policy, create a second control center, or change the QuickDesk native approval mechanism. QuickDesk 4.3.1.0 on 007 runs its native host as SYSTEM and the GUI/skill processes as elevated Administrator. The native auto-approval list is not a directory or command sandbox. The existing BYL Windows package is BLOCKED_REFERENCE_ONLY. Do not deploy this candidate to that runtime.

## Candidate delivered

`preflight.mjs` is a pure, dependency-free policy preflight, not an execution adapter, signing implementation or authorization authority. The authority snapshot is INTERNAL ONLY and must originate from the verified existing DC approval flow; accepting it from a caller would invalidate the design. An in-scope result is `REQUIRES_HOST_ENFORCEMENT` with `executionAllowed: false`. There is deliberately no executable allow result. An invalid scope returns `DENY`. The synthetic fixture root is a proposed test root, not a created directory or an approved production scope. The narrow ASCII Windows path grammar does not resolve actual filesystem paths. All raw shell and policy changes are denied by this candidate. No executable shell whitelist is implemented.

Run the isolated tests with Node.js 22+:

```sh
node --test integration/quickdesk-scoped/preflight.test.mjs
```

Local candidate results: 47/47, Linux container, Node v22.16.0. ZIP integrity and test rerun verified 2026-12-12. Not a Windows runtime, actual access control, signed grant, or production acceptance result.

## Gates for any future executable authorization feature (deferred)

1. Preserve these source-only candidate records in the canonical repository; any future runtime implementation requires its own approved development and release gate. Do not merge unrelated V4.3 work.
2. Locate and verify the actual released DC source, existing signed authorization/identity/revocation interfaces, and exact integration boundary. No new authorization protocol. Reuse reviewed code only with provenance. The source reference is not release permission.
3. Establish an actual low-privilege execution boundary with OS ACLs, handle-based path checks, reparse-point/hard-link/case sensitivity/race-safe handling and no caller-controlled executable, arguments, or environment. Validate source and destination and actual access rights. Prevent bypass through other enabled QuickDesk file/command tools, raw API, direct execution or alternate client. Maintain native confirmation whenever required. No blanket auto-approve, no direct invocation of unapproved backend, no remote exposure of unauthenticated ports. A raw working directory is not confinement.
4. Integrate with local owner approval and existing signed, revocable grants, binding exact caller/device/operations, validity, revision and canonical root. Recheck on every request. Scope enforcement must occur before dispatch and at the execution boundary. No client-supplied verification boolean. Policy changes, enrollment, privileged operations or ambiguous state stay on safe hold.
5. Actual 007 UAT: isolated owner-approved ACL and identity; positive scoped operations, negative cross-root, path aliases, reparse points, hard links and races, expiry/revocation, denied native consent, tool denial, audit and rollback. Validate Shell/Git/SSH separately against explicitly approved target and command boundaries. Test no impact on healthy Chrome or existing DC/QuickDesk.
6. Exact commit CI, signed reviewed release artifacts, explicit installation scope, rollback and production readback per AGENTS.md / standards/OPERATING.md. No executable authorization release label or deployment before all gates pass. This does not block publication of the explicitly limited operating standard.

## Remaining blockers

The current main has a reference-only self-hosted Windows package, not the approved runnable source/installer. Its README records a previously blocked source-bundle generator invocation. Do not retry or route around it. QuickDesk native skills currently execute elevated. No OS isolation established. Hardware virtualization is not enabled on 007. No VM deployment or reboot authorized.

The executable authorization design and preflight code in this directory remain review candidates only. It must not be used to approve or execute operations in a live system. Keep current QuickDesk manual confirmation and existing DC unchanged.
