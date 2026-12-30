#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
git apply --whitespace=nowarn .fix/fix.patch
node --check js/parts/world10-draw.js
git config user.name "Freebuff"
git config user.email "noreply@freebuff.com"
git add js/parts/world10-draw.js
git rm -q .fix/fix.patch .fix/apply.sh .github/workflows/apply-w10-text.yml
git commit -m "Update World 10 draw instructions to drop the hard-coded dots count"
git push
