#!/bin/bash
# Run every game test (Node only, no browser). Exits non-zero if any test fails.
cd "$(dirname "$0")"
fail=0
for t in *.test.js; do
  out=$(node "$t" 2>&1); rc=$?
  if [ $rc -ne 0 ]; then echo "FAIL $t: $(echo "$out" | grep -m1 -o 'AssertionError.*')"; fail=1; else echo "pass $t"; fi
done
exit $fail
