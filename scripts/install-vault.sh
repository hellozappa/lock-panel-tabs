#!/bin/sh
set -eu

if [ "$#" -ne 2 ] || [ "$1" != "--vault" ] || [ ! -d "$2/.obsidian" ]; then
  echo "Usage: npm run install:vault -- --vault /path/to/vault" >&2
  exit 1
fi

project=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
destination="$2/.obsidian/plugins/lock-panel-tabs"
mkdir -p "$destination"

if [ -f "$destination/main.js" ] || [ -f "$destination/manifest.json" ]; then
  backup=$(mktemp -d "${TMPDIR:-/tmp}/lock-panel-tabs-backup.XXXXXXXX")
  for asset in main.js manifest.json; do
    if [ -f "$destination/$asset" ]; then
      cp "$destination/$asset" "$backup/$asset"
    fi
  done
  printf 'Backed up runtime files to %s\n' "$backup"
fi

for asset in main.js manifest.json; do
  cp "$project/$asset" "$destination/$asset"
  cmp "$project/$asset" "$destination/$asset"
done
printf 'Verified runtime files in %s\n' "$destination"
