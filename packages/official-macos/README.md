# Official DC / macOS — R5 candidate, NOT approved for activation

Baseline: official npm 0.2.51 on US Mac. Supervisor and watchdog are the exact reviewed source snapshots observed 2026-12-09; the active launcher points at supervisor.mjs, not the imported supervisor-v2.mjs. Do not overwrite an existing installation. No local user session, auth helper, state, logs, or machine-specific plist is included.

## Fresh-device procedure (activation gate pending)
1. Follow ../../addnewdevice.md preflight. Confirm Node/npm and Python 3; verify publisher package and approved architecture. On the intended local user, install the pinned npm release in a dedicated user-owned prefix. Isolated npm installation of this exact version succeeded on US Mac (no enrollment). Copy the included package.json and package-lock.json into a new approved empty runtime prefix and run npm ci from that directory; the following is the observed isolated install pattern, not permission to overwrite an existing prefix:
   `npm install --prefix "$HOME/Library/Application Support/AICC/desktop-commander-runtime" --save-exact @wonderwhy-er/desktop-commander@0.2.51`
2. Use the publisher's remote command interactively from that prefix; complete local sign-in and verify official Online and hostname. Do not enable startup until enrollment is confirmed.
3. Review supervisor.mjs and watchdog.sh. The source assumes the AICC path and the com.aicc.desktop-commander-remote label. The actual Mac launcher and candidate supervisor differ; do not activate this candidate until clean-device rehearsal confirms the correct launch target and persisted-session behavior.
4. Approved future launchd configuration: per-user GUI domain, RunAtLoad and KeepAlive for supervisor; RunAtLoad and StartInterval 30 for watchdog; no automatic auth helper. Resolve node path locally. Do not use sudo or copy a plist with credentials. Verify no duplicate remote process.
5. Rollback: unload only the newly installed labels, preserve local enrollment unless the owner explicitly revokes it, remove only newly created package files. Never remove another existing DC installation.

Candidate checks: node --check supervisor.mjs; /bin/zsh -n watchdog.sh; isolated persistent-hold fixture 4/4 (marker and prior state, supervisor and watchdog); pinned npm install 0.2.51 and npm ci from the included portable lock both succeeded on US Mac. These do not test enrollment, launchd, reboot, or auth hold end to end.
