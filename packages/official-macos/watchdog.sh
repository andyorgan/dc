#!/bin/zsh
set -u
APP="$HOME/Library/Application Support/AICC"
STATE="$APP/desktop-commander-state.json"
STAMP="$APP/desktop-commander-watchdog.last_restart"
LOG="$HOME/Library/Logs/AICC/desktop-commander-watchdog.log"
LABEL="com.aicc.desktop-commander-remote"
UID_NUM=$(id -u)
NOW=$(date +%s)
mkdir -p "$(dirname "$LOG")"

log() { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" >> "$LOG"; }
restart_dc() {
  local reason="$1" last=0
  if [ -f "$STAMP" ]; then last=$(stat -f %m "$STAMP" 2>/dev/null || echo 0); fi
  if (( NOW - last < 300 )); then log "SKIP cooldown reason=$reason age=$((NOW-last))"; return 0; fi
  : > "$STAMP"
  log "RESTART reason=$reason"
  launchctl kickstart -k "gui/$UID_NUM/$LABEL" >> "$LOG" 2>&1 || log "RESTART_FAILED reason=$reason"
}

if [ -e "$APP/desktop-commander-auth-required" ]; then log "AUTH_REQUIRED persistent hold; no-auto-restart"; exit 0; fi
if ! launchctl print "gui/$UID_NUM/$LABEL" >/dev/null 2>&1; then restart_dc "launchd-job-missing"; exit 0; fi
if [ ! -f "$STATE" ]; then restart_dc "state-file-missing"; exit 0; fi
MTIME=$(stat -f %m "$STATE" 2>/dev/null || echo 0)
AGE=$((NOW-MTIME))
read -r REMOTE AUTH ISSUE_EPOCH <<EOF
$(python3 - "$STATE" <<'PY'
import json,sys,datetime
try:
    d=json.load(open(sys.argv[1]))
    issue=d.get('remoteIssueAt')
    epoch=0
    if issue:
        epoch=int(datetime.datetime.fromisoformat(issue.replace('Z','+00:00')).timestamp())
    print(d.get('remoteState','UNKNOWN'), '1' if d.get('authRequired') else '0', epoch)
except Exception:
    print('UNKNOWN', '0', 0)
PY
)
EOF
if [ "$AUTH" = "1" ] || [ "$REMOTE" = "AUTH_REQUIRED" ]; then
  log "AUTH_REQUIRED no-auto-restart"
  exit 0
fi
if (( AGE > 90 )); then restart_dc "supervisor-heartbeat-stale:$AGE"; exit 0; fi
if [ "$REMOTE" = "DEGRADED" ] && (( ISSUE_EPOCH > 0 && NOW - ISSUE_EPOCH > 180 )); then
  restart_dc "remote-degraded:$((NOW-ISSUE_EPOCH))"
  exit 0
fi
log "OK remote=$REMOTE heartbeat_age=$AGE"
exit 0
