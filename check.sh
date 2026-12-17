#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Checking Hub gitlink admission (offline)"
bash 00-meta/test-submodule.sh
cd website
pnpm install --frozen-lockfile
pnpm check
