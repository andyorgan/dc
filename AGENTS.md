# Permanent DC engineering rules

- Only manage company-owned or expressly authorized devices and identities; respect local consent, OS permissions and existing remote access policy.
- Official DC and self-hosted DC remain independent. Do not overwrite or migrate working endpoints, existing repositories or device identities.
- Read-only inventory first; make minimal, reviewed changes with explicit installation authorization and a rollback path.
- Healthy device and Chrome: do not restart. Never kill every Node process. Avoid duplicate instances.
- AUTH_REQUIRED is a safe hold; no automatic browser authorization, token refresh workaround or privilege escalation.
- Store no OAuth tokens, device sessions, private keys, passwords, production configuration or raw logs here. Review and redact source before import.
- Pin validated release versions; mark candidates and unverified steps clearly. Do not claim PASS without live evidence.
- New deployment: use local approved authorization, confirm both channels separately, verify identity and scoped read-only operations, then approve startup/recovery tests. Keep uninstall and revocation available.

- For every new device, begin with [addnewdevice.md](addnewdevice.md); preserve its verified/unverified distinction and local consent requirements.
