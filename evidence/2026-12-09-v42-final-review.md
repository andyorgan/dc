# V4.2 Stable final review — 2026-12-09

## Current fleet operational checks (approximately 02:21 UTC)
- Official list: 5/5 Online. BYL formal OAuth list: 5/5 reachable; verified=false, SIGNED_REQUEST_NOT_HEALTH_ATTESTED.
- Fresh hostname returns on both channels for all five devices: China Mac AdeMacBook-Pro.local; US Mac as-Mac-mini.local; YST-241030SSD; 007; PairDoll WIN-2606-Win. Official Windows non-ASCII output garbled on 007 and PairDoll, BYL correctly returned Chinese. China official call initially pending, original call result retrieved successfully without replay.
- China and US Mac official launch agents running; periodic watchdogs last exit 0, China idle at sample, US running at sample. Both BYL Mac agent labels have running PIDs.
- YST official task DesktopCommanderRemote Running/enabled. 007 official task Running/enabled; BYL supervisor Running/enabled and watchdog Ready/enabled.
- PairDoll BYL query did not see the named official task; independent official DC query under its current Administrator identity confirmed BYL-Official-DC-AlwaysOn-PairDoll Running/enabled. No task modifications. Visibility difference not resolved; no claim that both channels see identical task scopes.
- 007 tool discovery includes desktop_execute_plan, desktop_plan_status, desktop_plan_cancel. Discovery is not real browser plan acceptance. No user browser interaction, forced reboot, network disruption, or new enrollment performed.
- 007 isolated official npm retry PID 27220 completed exit 0, version 0.3.3 and launcher verified. Previous npm error was not a demonstrated package incompatibility.

## Closure decision
Existing fleet basic dual-channel operation: PASS. Full V4.2 Stable release: NOT ACCEPTED. Official Mac and Windows remain candidates; BYL Mac and Windows remain reference-only. Current signed BYL artifact, exact enrollment/rollback, fresh-device dual-channel acceptance, and full signed browser workflow acceptance remain outstanding. Prior safety-blocked source packaging was not retried. No forced reboot or live recovery test claimed.
PR #1 was mergeable/CLEAN, no status checks reported; not a CI PASS. Main has not been merged. Do not mark the full branch CLOSED under the owner's conditional completion request until the remaining release gates pass or the owner explicitly approves a reduced scope. No new development scope or production changes.

## Subsequent owner decision
On 2026-12-09 the owner explicitly approved the reduced existing-fleet scope and PR #1 merge. The historical findings above remain unchanged. See [closure record](2026-12-09-v42-closure.md) for the accepted scope and deferred gates.
