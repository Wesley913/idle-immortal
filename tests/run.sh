#!/bin/bash
# Run every game test in parallel (Node only, no browser). Exits non-zero if any test fails.
cd "$(dirname "$0")"
one(){
  if out=$(node "$1" 2>&1); then echo "pass $1"; else echo "FAIL $1: $(echo "$out" | grep -m1 -o 'AssertionError.*')"; exit 1; fi
}
export -f one
printf '%s\n' *.test.js | xargs -P "$(nproc)" -I{} bash -c 'one {}'
