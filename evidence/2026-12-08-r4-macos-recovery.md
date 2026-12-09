# R4 Mac recovery candidate and actual acceptance evidence

Status: candidate only; production not deployed.

- China Mac natural sleep 18:13:25 +0800, FullWake 18:47:17.
- BYL reachability observed 18:47:50; official READY handshake 18:48:08.
- Both hostname commands subsequently exited 0.
- Both Mac variants independently passed 4 isolated auth-hold/singleton
  cases. No production authorization was revoked or cleared.
- Original unreferenced child-restart timer reproduced premature supervisor
  exit. Final candidate retained the intended production 30000 ms delay.
- Actual isolated child-kill recovery: China Mac 30.07s, US Mac 30.09s;
  supervisor alive throughout, exactly two synthetic child launches, exit 0.
- Existing supervisor SHA256: China 97b6fbeee4f814bd1ef712fc3604340162d953276c348aa1d4c6da915d57a2c9;
  US 127e7b690bcf8fe39fd849420d04eb73ddbeb4ade8efec8a72c931d996ad95a3.
- Final candidate SHA256: China 4841c207b3e1c1eb33d66df4755a65b07b8d927649dbdaef90f2c1423fb5aa45;
  US a8f97a5cac217c99030b000f2ada9671f4e29d8849f9e5f8d74a87b714db5c5a.
- Common original watchdog SHA256 7bf5bb90b9619e37f597923a0302e98a2b0e98b2b63e002e7fa78cf3ea22ceb3;
  candidate d6a8ee0b1b4b792b8c3c82f8dd9832bb1d8d0f096fc7e9ab315776194644c27c.
- Original file backups verified byte-identical in each isolated temporary
  candidate directory. Temporary copies are not durable release backups.
- Remaining gates: review marker/state write failure and restart edges,
  approved recovery procedure, durable backup, scheduled maintenance rollout,
  live dual-channel regression. No healthy production process restarted.
- Windows: 007 pinned official 0.3.3 installation succeeded, candidate
  isolated checks 7/7. Task registration succeeded but start result 1 under
  Restricted execution policy; task disabled. PairDoll previous task
  registration denial remains. No policy relaxation or alternate path.

## Release preflight — 20:19 +0800

Both final candidate variants passed three additional isolated storage cases:
corrupt previous state, hold-marker write failure with valid state, and
state-write failure with surviving marker. Six cases passed; simultaneous
failure of both durable stores is not certified. No actual authorization
was revoked. No production service was restarted.

Both devices have local durable copies at
~/Library/Application Support/AICC/dc-release-archives/V4.2-R4-20261208
with two rollback files, two candidate files and a SHA256 manifest.
All eight files matched the expected hashes at copy time.
Status STAGED_NOT_ACTIVATED. Do not treat staging as a deployment.

007 official scheduled task remains Disabled with last result 1.
007 and PairDoll effective PowerShell execution policy is Restricted;
MachinePolicy, UserPolicy and CurrentUser policy are Undefined.
Node executable signature is Valid on both, which does not authorize
the watchdog scripts. Do not change policy or retry a denied registration
without the applicable local authorization. Existing service identities
and working channels are unchanged.

Fleet point-in-time status: official 5/5 Online, BYL 5/5 reachable.
Signed health attestation and actual full-fleet lifecycle recovery remain
separate release gates.

## Controlled Mac production activation — 20:25–20:27 +0800

Owner directed resolving the Mac runtime gate first. On each Mac, verified
candidate and rollback hashes, absence of authorization hold, and no active
official terminal sessions before installing the two files atomically with
existing file modes. Sent SIGTERM only to the existing official launchd job
com.aicc.desktop-commander-remote; KeepAlive restarted the supervisor.
No computer, Chrome, self-hosted agent, or gateway restart.

- US Mac mini: prior supervisor 1253/child 1265; new supervisor 69083/child
  69084. New runtime started 12:25:31.828Z, READY 12:25:39.079Z (7.251s).
  Official hostname PID 69148 completed exit 0. BYL continued executing.
  Deployment record ACTIVATED_VALIDATED.
- China Mac: prior supervisor 84606/child 84614; new supervisor 98524/child
  98526. New runtime started 12:26:22.082Z, READY 12:27:01.853Z (39.771s).
  Official list Online; original official hostname call
  6f91dabb-02ac-4766-899f-67c0d2c34c2b still pending at last retrieval.
  Do not replay. BYL continued executing.
  Deployment record ACTIVATED_READY_HOSTNAME_PENDING.
- Both production file hashes match the respective final candidate hashes
  recorded above. Old supervisor/child PIDs were absent on readback.
  Durable rollback files remain available. No rollback was necessary.
- Activation and initial handshake are not full reboot, network-loss,
  revocation or 24h stability acceptance. Windows gates remain unchanged.

## China Mac command regression

Initial official call 6f91dabb-02ac-4766-899f-67c0d2c34c2b terminated
with device-response timeout. Later read-only hostname command PID 99849
returned AdeMacBook-Pro.local and completed with exit 0 in 0.24s.
No second supervisor restart, no reauthorization, no command replay
while pending. Both Mac deployments now have actual command receipts.
The original transient timeout cause was not conclusively established.

## Windows authorization handoff

007 task BYL-Official-DC-AlwaysOn-007 remains Disabled after exit 1;
interactive effective execution policy Restricted. Prepared candidate and
installed script hash 4E23848AF0B9DEDF8D0BBE054A0560B1B335DAF287F2AA143A1AFF7378D2EEF7.
No execution policy change made remotely.

PairDoll formal BYL session runs as LOCAL SERVICE in session 0 (Restricted);
official interactive Administrator session 1 reports RemoteSigned.
Prior task registration denial remains. Existing official fixed launcher
and original watchdog retained. Adapted the previously tested 007 candidate
only for the existing global launcher path, stored as
%LOCALAPPDATA%/BYL-Official-DC-AlwaysOn/dc-watchdog-v42.candidate.ps1.
Syntax errors 0; SHA256
203D8C31F5FCB7BF7174F8C58347D03A3A8B019EB6B0CD526EC03103CDE1427A.
No task registration retried, no candidate executed. Normal local owner
authorization is still required; no privilege or execution policy bypass.

## Windows local authorization completed — 21:29 +0800

Owner completed normal local authorization on 007 and PairDoll.
007 CurrentUser RemoteSigned, official task BYL-Official-DC-AlwaysOn-007
Running, limited interactive, watchdog startup 20:40:17, persisted session
valid, original official PID 3652 retained, no duplicate.
PairDoll CurrentUser RemoteSigned, task BYL-Official-DC-AlwaysOn-PairDoll
Running, watchdog startup 21:28:24, persisted session valid, original
official PID 7440 retained, no duplicate.
Both startup/logon task configurations are present. Actual machine reboot
has not been performed. At 21:29 official 5/5 Online, BYL 5/5 reachable.

Original Windows DesktopCommanderRemote remains Running. Existing action
uses a legacy process-level execution-policy override. Current effective
policy Restricted. No change to existing task or production script.
Adapted 007 candidate only for original launcher/log paths, parsed with
zero errors. Candidate SHA256
FC93FC01B3D2336F93C0270A61498D9E90AD9BDB52355D22B5CB0239CF77474F.
Verified original and candidate backup copies at
D:/ai/_system/desktop-commander/release-archives/V4.2-R4-20261208.
Status STAGED_NOT_ACTIVATED. Local normal authorization and controlled
task activation without legacy override remain pending.

## YST-241030SSD (YBY Windows) final production activation — 2026-12-09

Owner confirmed CurrentUser RemoteSigned on YST. Verified effective
RemoteSigned, no MachinePolicy override, original V2.3 script hash
D7B98F91B622ABD4D05941D7561E59A4E95597EC0F0C1CC2096EA6C25F03B565,
candidate hash FC93FC01B3D2336F93C0270A61498D9E90AD9BDB52355D22B5CB0239CF77474F,
and both rollback copies. The official remote process PID 14804 was
confirmed live and preserved throughout activation.

Task DesktopCommanderRemote was updated in-place: same Administrator
interactive limited principal, existing boot/logon triggers, existing
enabled state and retry settings. Action now runs
D:/ai/_system/desktop-commander/dc-watchdog-v42.ps1 with no
ExecutionPolicy Bypass. Old watchdog PID 860 exited; new task-launched
watchdog PID 22136 is running. Exactly one official remote node PID
14804 remains; no duplicate. Startup log:
2026-12-09 09:11:31 V2.3 watchdog started; persisted_session=True.
Actual official Desktop Commander hostname command returned YST-241030SSD,
exit 0, 0.11s. Production activation PASS; rollback archive retained.
No computer reboot, Chrome closure, official DC restart, or self-hosted
agent/gateway restart was performed.
