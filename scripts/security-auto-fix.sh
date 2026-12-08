#!/usr/bin/env bash
set -euo pipefail

if ! command -v xvfb-run >/dev/null 2>&1; then
  echo "xvfb-run is required to run the VS Code tests on Linux." >&2
  exit 1
fi

audit_report=$(mktemp)
trap 'rm -f "$audit_report"' EXIT

set +e
npm audit fix --package-lock-only --ignore-scripts --json > "$audit_report"
audit_status=$?
set -e
node -e "const fs = require('fs'); const r = JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); if (r.error || !r.audit || !r.audit.metadata) { console.error(r.error || 'Invalid audit fix response'); process.exit(1); }" "$audit_report"
if [ "$audit_status" -gt 1 ]; then
  echo "npm audit fix failed with exit code $audit_status" >&2
  exit "$audit_status"
fi

npm ci --no-audit --no-fund
xvfb-run -a npm test
