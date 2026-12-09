# Andy DC Infrastructure Standard V1.0

Status: INITIAL BASELINE — 2026-12-08. Not yet a fully validated release.

Purpose: five existing computers reachable through independent official and self-hosted DC channels, with repeatable onboarding of authorized new computers. This private repository is the sole canonical engineering and approved deployment asset center for all future company DC updates and optimizations, including official DC integration and self-hosted BYL DC on Mac and Windows. Existing source repositories and production endpoints stay unchanged until a separately approved migration. See [permanent repository ownership rules](AGENTS.md).

Start with [operating standard](standards/OPERATING.md), [onboarding](runbooks/ONBOARDING.md), [Windows recovery](runbooks/WINDOWS-NPM.md), and [fleet baseline](evidence/2026-12-08.md).

Always-on means automatic start and bounded recovery when the machine is powered, connected and the required user session exists; it is not a guarantee of uninterrupted connectivity. Do not copy credentials or auto-approve device authorization. Never restart a healthy device just to test recovery.

## New-device entry point

Read [addnewdevice.md](addnewdevice.md) first for every new device. It is the canonical deployment entry point; linked runbooks and acceptance evidence define verified steps and outstanding gates.
