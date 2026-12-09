# V4.2 Stable R5 — deployment package catalog

Canonical onboarding entry: [addnewdevice.md](../addnewdevice.md). All four tracks are separate. These are review artifacts, not approved releases. Do not activate on a healthy existing device.

| Track | Artifact status | Source |
|---|---|---|
| Official macOS | CANDIDATE | official-macos/README.md |
| Official Windows | CANDIDATE | official-windows/README.md |
| BYL macOS | BLOCKED_REFERENCE_ONLY | byl-macos/README.md |
| BYL Windows | BLOCKED_REFERENCE_ONLY | byl-windows/README.md |

Build: python3 packages/build.py. Output: dist/r5/. Each archive contains only an explicit allowlist of files and SHA256SUMS. Reference archives are documentation only, not installable. Archive hashes are integrity checks, not publisher signatures. No credentials, device identity, raw config, logs or private keys. Do not distribute as a signed release.

Release gate: exact approved source/dependency versions, portable installation, local enrollment, startup, duplicate protection, authorization hold, real hostname via both channels, revocation and rollback on a new authorized device or isolated equivalent. Record evidence and approve before changing status. No existing device reboot, service restart or permission expansion is needed for packaging.

2026-12-09 follow-up: canonical portable BYL Agent source identified and existing isolated tests passed 15/15. Source-bundle generator invocation blocked by tool safety check; both BYL tracks remain reference-only. Official macOS candidate now includes a review-only launchd renderer, tested without loading services. See [follow-up evidence](../evidence/2026-12-09-r5-followup.md).

2026-12-09 final review: isolated Windows npm retry completed successfully (0.3.3 and launcher verified). Both official candidates have isolated installation evidence, not fresh-device acceptance. See [final review](../evidence/2026-12-09-v42-final-review.md).
