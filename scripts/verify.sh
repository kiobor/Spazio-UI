#!/usr/bin/env bash
# Catena completa di verifica.
set -euo pipefail
log="$(mktemp)"
for s in build:tokens format:check lint typecheck test test:e2e build build-storybook; do
  echo "== $s"
  npm run -s "$s" >"$log" 2>&1 || { tail -40 "$log"; exit 1; }
  grep -E 'Test Files|Tests |passed|failed|dist: ok' "$log" | tail -3 || true
done
echo "VERIFICA OK"
