# New-device acceptance checklist (manual approved workflow)

Before enrollment:
- [ ] Device owner authorizes both independent DC channels and intended OS account.
- [ ] OS/architecture, free disk space, network, supported Node/package versions confirmed.
- [ ] Obtain reviewed official and self-hosted packages with provenance and integrity.
- [ ] Keep local recovery and existing working channels intact.

Deployment:
- [ ] Official DC install as intended user; Windows use the pinned known workaround only if relevant. Complete publisher's local enrollment. Do not reuse session data.
- [ ] Self-hosted DC: use existing approved OAuth enrollment and scoped authorization; verify gateway trust. Do not use a historical source commit as production package.
- [ ] Confirm unique device identity, permissions and read-only hostname/file operation on each channel.
- [ ] Inspect launchd job or authorized Windows task, exact paths, run identity and duplicate protection. If OS denies registration, stop and arrange authorized local action.
- [ ] Confirm recovery and authorization hold on an approved test environment, without interrupting existing production.
- [ ] Verify revocation and rollback; record timestamps, package versions and evidence (no secrets).
- [ ] Both channels pass before handover. Never label mere Online/reachable as complete acceptance.

Status: checklist only; no new device rehearsal has been performed.
