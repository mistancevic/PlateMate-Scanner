#!/usr/bin/env bash
# The build as Preview does it (Dockerfile): a clean copy of the last commit, npm ci from the lockfile, npm run build, prune.
# Run it before every merge into main. Learned on 25 December 2026: 0.4.25 passed every check here and failed in Preview,
# because the version bump had also changed a package in package-lock.json; node_modules here was installed long before.
set -euo pipefail
cd "$(dirname "$0")/.."; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
git archive HEAD | tar -x -C "$D"; cd "$D"; rm -f node_modules
npm ci --no-audit --no-fund --loglevel=error; npm run build; npm prune --omit=dev --no-audit --no-fund --loglevel=error
test -s dist/server.cjs && test -s dist/index.html && echo "clean build ok: $(node -p 'require("./package.json").version')"
