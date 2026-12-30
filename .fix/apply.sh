#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
git apply --whitespace=nowarn .fix/fix.patch
node --check js/turtle.js
node --check js/grownups-report.js
git config user.name "Freebuff"
git config user.email "noreply@freebuff.com"
git add js/turtle.js js/grownups-report.js
git rm -q .fix/fix.patch .fix/apply.sh .github/workflows/apply-w10-fix.yml
git commit -m "Count World 10 as typed code and restore dots on reload"
git push
