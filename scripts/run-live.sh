#!/bin/bash
set -euo pipefail
: "${SUITE_ROOT:?Set SUITE_ROOT to the absolute checkout path}"
: "${EVALS:?Set EVALS to the rikyu-evals executable}"
: "${CLAUDE_BIN:?Set CLAUDE_BIN to the Claude Code executable}"
: "${CLAUDE_CODE_OAUTH_TOKEN:?Supply Claude Code authentication in the environment}"
case "$SUITE_ROOT" in /*) ;; *) echo 'SUITE_ROOT must be absolute' >&2; exit 2 ;; esac
for executable in "$EVALS" "$CLAUDE_BIN" node python3; do
  command -v "$executable" >/dev/null 2>&1 || { echo "Executable not found: $executable" >&2; exit 127; }
done
export SUITE_ROOT
cd "$SUITE_ROOT"
python3 scripts/render-cases.py
mkdir -p evals/reports
TAG=$(date -u +%Y%m%dT%H%M%SZ)-$$
for S in filesystem memory; do
  OUT="$SUITE_ROOT/evals/reports/$S-$TAG"
  rc=0
  "$EVALS" run --client --client-version 2.1.332 --claude-bin "$CLAUDE_BIN" \
    --client-tools '' --permission-mode bypassPermissions --state-mode none --trials 3 \
    --max-client-runs 24 --client-timeout 120 --allow-unqualified \
    --sandbox "$SUITE_ROOT/bin/$S-server" --cases "$SUITE_ROOT/.rendered/$S/cases" \
    --ontology "$SUITE_ROOT/suites/$S/ontology.yaml" --fixtures "$SUITE_ROOT/suites/$S/fixtures.yaml" \
    --output "$OUT" --run-id "$S-$TAG" > "$OUT.log" 2>&1 || rc=$?
  echo "$S rc=$rc"
  if [ -f "$OUT/report.json" ]; then
    "$EVALS" report --format csv --input "$OUT/report.json" --output "$OUT" \
      --cases "$SUITE_ROOT/.rendered/$S/cases" --ontology "$SUITE_ROOT/suites/$S/ontology.yaml" \
      --fixtures "$SUITE_ROOT/suites/$S/fixtures.yaml"
  fi
  grep -m1 '^Cases attempted' "$OUT.log" || true
  if [ "$rc" -ne 0 ]; then exit "$rc"; fi
done
