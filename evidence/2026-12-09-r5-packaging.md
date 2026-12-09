# R5 packaging evidence — 2026-12-09

Scope: isolated packaging only, no production service changes, enrollment, gateway changes, or device/Chrome restart. Formal BYL OAuth list returned 5/5 reachable, not health-attested. Existing R4 evidence remains historical.

## Official macOS
- Observed runtime npm 0.2.51. Actual launch script points to desktop-commander-supervisor.mjs; reviewed candidate desktop-commander-supervisor-v2.mjs differs. Candidate SHA256 a8f97a5cac217c99030b000f2ada9671f4e29d8849f9e5f8d74a87b714db5c5a; watchdog d6a8ee0b1b4b792b8c3c82f8dd9832bb1d8d0f096fc7e9ab315776194644c27c. These differ from earlier source inventory. No runtime source was overwritten.
- node --check and zsh -n passed. Isolated HOME fixture: prior marker and prior AUTH_REQUIRED state both held supervisor with childPid=null; watchdog skipped restart in both cases (4/4). No actual launchd activation or reboot test.
- Isolated npm 0.2.51 installation passed. First generated lock used temporary relative paths; rejected it. Generated portable lock from the intended working directory, verified no parent paths and registry-only URLs; npm ci from this lock passed, launcher exists, version 0.2.51. SHA256 15bbd5a302cabb1c7918be1fd7039db30d45a504a3c42d7da3213cbbcfdd3888.
- Fresh-device publisher enrollment and startup/rollback remain pending.

## Official Windows
- 007 active V4.2 watchdog copied as normalized UTF-8/LF source. Actual PowerShell parser PASS on 007, normalized source SHA256 4e23848af0b9dedf8d0bbe054a0560b1b335daf287f2aa143a1aff7378d2eef7 matches candidate. Prior R4 task and npm 0.3.3 installation are real baseline evidence, not fresh-device acceptance.
- New isolated npm installation started on 007, no enrollment or task registration. Result pending at this evidence checkpoint.

## Self-hosted macOS/Windows
- Mac US agent source reviewed; hardcoded user paths, distinct China variant, gateway release is not client package. Windows current 007 agent depends on device-specific companion path; existing source zip is partial, supervisor/watchdog Authenticode NotSigned. The signed companion is not a signed full installer. Source and hash references are in the two reference bundles.
- A GitHub API source tree lookup using the historical abbreviated release ref returned HTTP 404; no alternate authorization attempted. Current local source inventory is not proof of a complete approved portable client release.
- Both self-hosted tracks BLOCKED_REFERENCE_ONLY until approved portable client artifact and existing enrollment workflow are verified. No copied production configuration or credentials.

## Deliverables
Four deterministic review archives, two official candidates and two reference-only archives. ZIP integrity and SHA256 verified; not signatures. No production-approved package, no new-device end-to-end acceptance. R5 remains open.
