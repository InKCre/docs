#!/usr/bin/env bash
set -euo pipefail

check="$(cd "$(dirname "$0")" && pwd)/skills/edit-svc-shared-docs/scripts/check-submodule.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
export HOME="$tmp" GIT_CONFIG_NOSYSTEM=1 GIT_ALLOW_PROTOCOL=file
git config --global user.name Test
git config --global user.email example@example.invalid
url=https://github.com/InKCre/docs.git
git config --global "url.$tmp/hub.insteadOf" "$url"

git init -q -b main "$tmp/hub"
git -C "$tmp/hub" commit -qm base --allow-empty
git init -q -b main "$tmp/unit"
cd "$tmp/unit"
git submodule add -q "$url" docs/_shared
git commit -qm base
verify() { bash "$check" --repo-root "$PWD" --mode "$1"; }
reject() {
  if verify pre-commit; then echo "Accepted $1" >&2; exit 1; fi
}
verify pre-bump
reject "unchanged gitlink"
git -C "$tmp/hub" commit -qm accepted --allow-empty
git -C "$tmp/hub" switch -qc topic
git -C "$tmp/hub" commit -qm pending --allow-empty
git -C docs/_shared fetch -q origin
git -C docs/_shared checkout -q origin/topic
git add docs/_shared
reject "topic commit"
git -C docs/_shared checkout -q origin/main
reject "unstaged checkout"
git add docs/_shared
verify pre-commit
touch docs/_shared/dirty
reject "untracked Hub file"
rm docs/_shared/dirty
touch extra
git add extra
reject "mixed commit"
git reset -q -- extra
git -C "$tmp/hub" switch -q main
git -C "$tmp/hub" commit -qm next --allow-empty
verify pre-commit
mv docs/_shared "$tmp/saved"
mkdir docs/_shared
reject "ordinary directory"
