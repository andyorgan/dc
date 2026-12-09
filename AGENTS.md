# Permanent DC engineering rules

## Canonical repository ownership — 2026-12-09

- `andyorgan/dc` is the sole canonical repository for all future company DC engineering: official DC integration, self-hosted BYL DC, Mac/Windows clients, deployment packages, startup/recovery, security, tests, onboarding and maintenance documentation.
- Start every new DC development, update, optimization or bug-fix task in this repository; review changes here and use its approved main branch as the source of truth for future DC releases.
- Historical DC code in AICC, YBY-Core or other repositories is a reference or existing runtime dependency, not a second development home. Reuse reviewed mature code with provenance; do not automatically migrate, delete, rename or rewrite historical repositories, or switch running endpoints. Any necessary source transfer or dependency cutover requires its own review and authorization.
- Do not create another DC repository or maintain parallel DC implementations without explicit owner approval. Business projects may consume approved DC interfaces without becoming the DC development home.
- Existing release, consent, signing, rollback and evidence gates remain unchanged. Repository ownership is not deployment authorization.

- Only manage company-owned or expressly authorized devices and identities; respect local consent, OS permissions and existing remote access policy.
- Official DC and self-hosted DC remain independent. Do not overwrite or migrate working endpoints, existing repositories or device identities.
- Read-only inventory first; make minimal, reviewed changes with explicit installation authorization and a rollback path.
- Healthy device and Chrome: do not restart. Never kill every Node process. Avoid duplicate instances.
- AUTH_REQUIRED is a safe hold; no automatic browser authorization, token refresh workaround or privilege escalation.
- Store no OAuth tokens, device sessions, private keys, passwords, production configuration or raw logs here. Review and redact source before import.
- Pin validated release versions; mark candidates and unverified steps clearly. Do not claim PASS without live evidence.
- New deployment: use local approved authorization, confirm both channels separately, verify identity and scoped read-only operations, then approve startup/recovery tests. Keep uninstall and revocation available.

- For every new device, begin with [addnewdevice.md](addnewdevice.md); preserve its verified/unverified distinction and local consent requirements.
