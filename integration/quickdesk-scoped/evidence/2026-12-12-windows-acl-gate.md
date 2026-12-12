# S3.5 / S4 — 007 Windows execution boundary evidence

Date: 2026-12-12. Candidate only. Production release remains BLOCKED.

## Observed production identity and provenance

Existing DC launch files on 007 match the V4.2 reference SHA256 values recorded in packages/byl-windows/README.md (dc-agent.mjs, supervisor-v2.ps1, watchdog-v2.ps1, start-dc-agent.ps1). E: is NTFS. LocalAccounts cmdlets and Secondary Logon are available. This is launcher provenance, not proof of an approved portable signed release or authorization adapter.

## Bounded actual Windows test

Using the already authorized DC channel, attempted an ephemeral standard local user and isolated NTFS fixture with two synthetic directories (allowed and protected), no business data. The first attempt failed New-LocalUser parameter validation because the proposed description exceeded the 48-character limit; no account or directory remained. After correcting that ordinary input validation error, the second attempt created a temporary standard account (not a member of Administrators), configured fixture ACLs, and launched the fixed test script under the temporary account using Windows Secondary Logon. The Windows script execution policy refused script execution with SecurityError / UnauthorizedAccess. This is an execution-policy safe hold, not an ACL denial test. Do not retry via policy bypass, alternate shell or another execution surface.

Observed sanitized receipts (DC process 33568):

```text
TEMP_STANDARD_ACCOUNT_CREATED
SecurityError / FullyQualifiedErrorId: UnauthorizedAccess
PROBE_EXIT=<not available>
PROTECTED_FIXTURE_UNCHANGED=True
TEMP_ACCOUNT_REMAINING=False
TEMP_FIXTURE_REMAINING=False
```

The fixed script never supplied the low-privilege positive or cross-root negative operation receipts. The protected sentinel was unchanged, but that is not proof of enforcement against an executing worker. The temporary account and test directories were removed. No policy change, service installation, native QuickDesk approval change, or production endpoint change was made.

## Gate status and next action

- S3.5: identity and fixture setup observed; actual constrained execution is NOT PASSED.
- S4: file read/write/rename under low-privilege worker, cross-root and alias denial, grant revocation, terminal/Git/SSH, integration audit and rollback remain NOT RUN or NOT PASSED.
- S5: no release or deployment. Existing QuickDesk Skills continue to require their native confirmation and run with the existing elevated identity.

A trusted release owner must supply the existing approved signed execution artifact or explicitly approve a policy-compliant signed test/host executable using the established local deployment channel. Preserve the Windows execution policy and all DC/QuickDesk authorization boundaries. Verify the actual runtime identity, ACL behavior and existing signed grant/revocation binding before any activation. A separate account or this preflight module alone is not host isolation. Do not use the previously blocked source-bundle generator or another route around it.
