# V4.3 release gate checkpoint — 2026-12-09 12:02–12:05 UTC+08

- Signed native bridge 48221553343: PASS on macOS and Windows. Exact original
  Agent source, real upstream v0.3.5 native server, synthetic key and loopback.
  Full run 48221553362: macOS PASS; Windows and Linux FAIL.
- Focused run 48221553434 reports: Windows release-alpha-promotion assertion
  reads CRLF workflow lines against LF-only regex. Three version assertions
  and dry-run dispatch assertion passed. Set autocrlf=false before checkout
  on disposable CI runners, no upstream code or production git config change.
- Linux docker-installer-restart fixture selected only one of two expected
  desktop stand-ins and another stand-in was no longer running.
  POSIX native-range fixed oracle for /bin/bash x{Z..a} disagreed on an
  empty/backslash slot. Security-relevant parser suite remains a FAIL.
  Focused diagnostics align Node 22 with upstream CI; no skipping or waiving
  these assertions, no Linux production deployment in current fleet.
- US Mac Chrome running but zero windows; current console user exists.
  PairDoll BYL session 0, no Chrome process visible. No session or privilege
  change. These devices cannot pass existing-window UAT in current state.
- 04:03 UTC official 5/5 Online, formal BYL OAuth 5/5 reachable, un-attested.
  No production runtime release, rollback or permission expansion approved
  by test evidence. Previous V4.2 safety-blocked bundle generator not retried.
  Do not use the historical Agent snapshots as a production installer.
