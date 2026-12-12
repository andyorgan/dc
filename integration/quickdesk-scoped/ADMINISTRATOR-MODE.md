# Administrator coordination mode — R1–R4

Owner direction, 2026-12-12: use the existing Administrator account on 007 and stop the separate low-privilege account/VM experiment. This changes the intended operational scope, not the existing DC and QuickDesk authorization boundary.

## Permitted operating mode

- Existing DC OAuth for code, files, terminals and the existing signed/local-consent flow.
- QuickDesk for proven native read-only and visual functions on the approved device, with native consent and trust policy unchanged.
- The scoped preflight candidate remains non-executable. Its lexical path check is not a security sandbox, a grant verifier, a host adapter or permission to run a command. Administrator has broad access; do not describe this mode as filesystem isolation.
- Native write and command actions require the existing QuickDesk confirmation when applicable. Do not retry expired or denied requests through another tool, disable confirmation, change the trust policy, impersonate the user, or turn the preview into an execution authorization.
- Git and SSH remain DC tasks in ordinary operations, not a way to complete a denied QuickDesk action. A QuickDesk-specific Git/SSH acceptance must obtain its own native confirmation and actual receipt on an approved test target.
- Keep the existing DC V4.2 service, device identities, daily Chrome and QuickDesk service unchanged. No new control center or network endpoint.

## R1–R4 receipts, 2026-12-12

R1: Existing Administrator context actually verified on 007. Node v24.21.0. Two source blobs copied to a fresh temporary fixture from the exact PR head 1bd9d9db2658f056b733973cc8359ceb17f5c938 and verified by Git blob SHA1 before running. DC process 71932:

    GIT_BLOB_MATCH=preflight.mjs
    GIT_BLOB_MATCH=preflight.test.mjs
    ADMINISTRATOR_CONTEXT=True
    NODE_VERSION=v24.21.0
    [47 passing test dots]
    PRECHECK_TEST_EXIT=0
    OWN_TEST_DIR_REMAINING=False

R2: 47/47 pure preflight tests pass on real Windows, not OS enforcement or live signature/authorization integration. No runtime hook deployed. DC process 1400 returned the actual QuickDesk device summary response and confirmed native trust settings. The response was not a full audit completeness test.

R3: Same read-only QuickDesk session through DC and exact synthetic test file:

    NATIVE_CONFIRMATION_RETAINED
    QUICKDESK_READ_ONLY_RECEIPT_PASS
    DEVICE_SUMMARY_RESPONSE=true
    PREVIEW_ONLY=write_file;RISK=medium;RECOMMENDATION=confirm
    PREVIEW_ONLY=run_command;RISK=high;RECOMMENDATION=confirm
    PREVIEW_ONLY=run_command;RISK=high;RECOMMENDATION=confirm
    NO_WRITE_OR_SHELL_DISPATCH
    SEED_UNCHANGED=True

The two command previews used git --version and ssh -V. Neither command was executed by QuickDesk. Earlier create-directory confirmation expired; no automatic replay or substitute execution. The user selecting Administrator does not constitute a native local approval response. No OS permission isolation has been achieved or is claimed in this mode.

R4: The owner explicitly approved merge and publication of the narrowed parallel-use operating standard on 2026-12-12, following the recommendation to stop pursuing complete QuickDesk replacement of DC. Prior candidate CI on 85b34c3e148bb25baa68910d2673207a1a1e9bdb succeeded on Windows and Linux (runs 48938963516 and 48938958987). Require successful CI for the final PR head before merge. No new authorization runtime or binary is released. The exact live integration, positive native write/terminal/Git/SSH receipts, signed artifact and deployment gates are deferred, not passed. Existing repository reference-only self-hosted Windows package remains unchanged. No production service modification or new persistent grant. Do not enable the preflight as an authorization hook.

Previous low-privilege experiment is retired, not marked PASS. See evidence/2026-12-12-windows-acl-gate.md for historical result. No more account creation or VM setup is required for the narrowed Administrator coordination mode.

## Approved daily-use scope

007 only, through the existing authorized DC-mediated QuickDesk connection. Verified native screenshot, OCR, synthetic mouse click and single-character key input, real public-page visual read/scroll, and read-only file and directory functions may be used within the existing task approval and tool policy. Precise real-page link navigation, full-text paste, file writes, terminal/Git/SSH via QuickDesk, independent ChatGPT MCP ingress and OS-level scoped authorization are not accepted as passed. No public raw WebSocket or HTTP exposure. No restart, installation, trust-policy modification, or service cutover is required for this operating standard. DC remains the primary development tool; OpenClaw is outside this delivery. Keep rollback straightforward: cease QuickDesk use and retain the existing DC channels; any later uninstall or policy change is a separately approved action.
