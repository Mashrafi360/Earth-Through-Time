#!/usr/bin/env bash
# Phase 9 on 4195 (clean build from full release), current build on 4190.
set -euo pipefail
for phase in 9 10; do
  : > "evidence/timing-$phase.txt"
done
: >evidence/queries10.txt
for phase in 9 10 10 9; do
  port=4190
  if [[ $phase == 9 ]]; then port=4195; fi
  node scripts/performance6.mjs chromium "$port" "$phase" >>"evidence/timing-$phase.txt"
  node scripts/performance7.mjs chromium "$port" >>"evidence/timing-$phase.txt"
  if [[ $port == 4190 ]]; then node scripts/find10.mjs >>evidence/queries10.txt; fi
done
