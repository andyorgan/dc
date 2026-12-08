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
