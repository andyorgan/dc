# V4.3 follow-up: bounded integration and live read-only UAT

- Prior full native run 48217892643: Mac complete PASS; Linux two suite
  failures (docker-installer-restart.test.js, test-posix-native-ranges.js);
  Windows one suite failure (test-release-alpha-promotion.js). Docker test
  observed wrong stand-in selection on Linux; the remaining two exact
  assertions were not in the displayed runner log. No blanket waiver.
  Rerun 48219314541: macOS PASS, Linux and Windows pending at checkpoint.
- Signed native bridge CI 48219314452: PASS. Historical Agent source hashes
  checked; actual official v0.3.5 native stdio with signed loopback HTTP
  passed read/list/info/write, node version, sessions, allowlist/signature/
  replay tests. 8 discovered permitted tools. Not production OAuth UAT.
- Downloaded all three native tool-catalog artifacts from 48217892643.
  compare-tools: Windows vs Mac and Linux vs Mac each 25/25, zero missing,
  extra or schema mismatch. Current production BYL discovery remains scoped
  and strips input schema; do not claim remote 100% parameter parity.
- China Mac actual BYL start_process -> existing Chrome Apple Events:
  unique recognized business tab, exact window/tab binding, URL unchanged
  around a read-only DOM query. Receipt origin=https://merchants.google.com,
  ready=complete, bodyPresent=true. No account data read or business write.
- Windows current BYL process -> native UI Automation, read-only:
  YST visible Chrome window in session 1, 20 accessible tab items;
  007 visible Chrome window in session 1, 15 accessible tab items,
  one exact active ERP host and one accessible document element.
  YST active page did not match the approved host list. No tab selection,
  injection, security-setting change or business mutation.
- Prior US Mac zero windows and PairDoll unconfirmed browser state remain
  open; no attempt to work around policy or access denial.
- No production deployment. V4.2 remains operating. Official installer
  release and BYL signed release/rollback/actual OAuth validation gates
  remain required. Do not equate isolated integration with rollout.

Only acceptance harness changes: extend signed bridge test to Windows
with isolated profile path, and isolate the three upstream failure
diagnostics (no upstream code changes; reports retained as artifacts).
