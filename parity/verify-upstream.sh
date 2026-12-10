#!/bin/sh
set -eu
commit=d8a8b1198ce7de0928b6865e92a7c0ea37ba4f6b
tree=e381fcad3bf453b298fc4ea4c0155fd0ea005e8f
path=upstream/desktop-commander
test "$(git rev-parse HEAD:$path)" = "$commit"
test -f "$path/LICENSE"
test "$(git -C "$path" rev-parse HEAD)" = "$commit"
test "$(git -C "$path" rev-parse 'HEAD^{tree}')" = "$tree"
test -z "$(git -C "$path" status --porcelain --untracked-files=no)"
printf 'Exact upstream commit %s, tree %s\n' "$commit" "$tree"
