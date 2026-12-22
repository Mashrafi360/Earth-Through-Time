#!/usr/bin/env bash
set -eo pipefail
mkdir -p evidence
npm ls --depth=0 > evidence/dependencies.txt
npm run typecheck > evidence/typecheck.txt 2>&1
echo "TypeScript exited 0" >> evidence/typecheck.txt
npm run lint > evidence/lint.txt 2>&1
echo "Lint exited 0" >> evidence/lint.txt
npm run coverage > evidence/coverage.txt 2>&1
python3 scripts/notices.py --check > evidence/notices.txt
npm run build > evidence/build.txt 2>&1
npm test -- --trace off > evidence/tests.txt 2>&1
