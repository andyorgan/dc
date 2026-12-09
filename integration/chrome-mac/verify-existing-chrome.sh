#!/bin/sh
# Local consent and explicit window binding are required. No restart, login,
# browser preference change, or access to existing tab contents.
set -eu
case "${1:-}" in ''|*[!0-9]*) echo "Usage: $0 approved-window-id" >&2; exit 2;; esac
d=$(mktemp -d /tmp/dc-v43-chrome-fixture.XXXXXX)
trap 'rm -f "$d/index.html"; rmdir "$d"' EXIT
printf '%s\n' '<!doctype html><meta charset="utf-8"><title>BYL V43 DOM fixture</title><input id="txt"><button id="btn" onclick="document.title=document.getElementById(&quot;txt&quot;).value">Confirm fixture</button>' > "$d/index.html"
osascript - "$1" "file://$d/index.html" <<'APPLESCRIPT'
on run argv
 set targetId to item 1 of argv as integer
 set targetURL to item 2 of argv
 if application "Google Chrome" is not running then error "CHROME_NOT_RUNNING"
 tell application "Google Chrome"
  set matches to every window whose id is targetId
  if (count of matches) is not 1 then error "EXACT_WINDOW_NOT_AVAILABLE"
  set w to item 1 of matches
  set tempId to missing value
  try
   set t to make new tab at end of tabs of w with properties {URL:targetURL}
   set tempId to id of t
   delay 1
   if URL of t is not targetURL or title of t is not "BYL V43 DOM fixture" then error "FIXTURE_NOT_CONFIRMED"
   set receipt to execute t javascript "document.getElementById('txt').value='BYL_V43_DOM_PASS';document.getElementById('btn').click();document.title"
   if receipt is not "BYL_V43_DOM_PASS" then error "FIXTURE_DOM_NOT_CONFIRMED"
   close t
   set tempId to missing value
   return "EXISTING_CHROME_DOM_FIXTURE_PASS"
  on error messageText number errorNumber
   if tempId is not missing value then
    try
     close (first tab of w whose id is tempId)
    end try
   end if
   error messageText number errorNumber
  end try
 end tell
end run
APPLESCRIPT
