#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  check-submodule.sh --repo-root <unit-repo-path> --mode <pre-bump|pre-commit>

Checks:
  - docs/_shared exists and is a git repo
  - .gitmodules maps docs/_shared to InKCre/docs
  - submodule worktree is clean
  - commit is on origin/main and pre-commit stages only this gitlink
EOF
}

REPO_ROOT=""
MODE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --repo-root)
      REPO_ROOT="${2:-}"
      shift 2
      ;;
    --mode)
      MODE="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[ERROR] Unknown arg: $1" >&2
      usage
      exit 2
      ;;
  esac
done

if [[ -z "$REPO_ROOT" || -z "$MODE" ]]; then
  echo "[ERROR] Missing required arguments." >&2
  usage
  exit 2
fi

if [[ "$MODE" != "pre-bump" && "$MODE" != "pre-commit" ]]; then
  echo "[ERROR] mode must be pre-bump or pre-commit." >&2
  exit 2
fi

REPO_ROOT="$(cd "$REPO_ROOT" && pwd)"
SUBMODULE_PATH="$REPO_ROOT/docs/_shared"
GITMODULES_PATH="$REPO_ROOT/.gitmodules"

fail() { echo "[ERROR] $*" >&2; exit 1; }

# Git hooks can export the parent repository's index and work tree.
hub() (
  unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX GIT_COMMON_DIR
  git -C "$SUBMODULE_PATH" "$@"
)

canonical() {
  case "$1" in
    git@github.com:InKCre/docs.git|https://github.com/InKCre/docs.git) ;;
    *) fail "Expected InKCre/docs as Hub" ;;
  esac
}

canonical "$(git config -f "$GITMODULES_PATH" --get submodule.docs/_shared.url)"
[[ "$(git config -f "$GITMODULES_PATH" --get submodule.docs/_shared.path)" == docs/_shared ]] ||
  fail "Invalid Hub path"
[[ "$(hub rev-parse --show-toplevel)" == "$(cd "$SUBMODULE_PATH" && pwd -P)" ]] ||
  fail "Hub is not initialized"
canonical "$(hub config --get remote.origin.url)"
changes="$(hub status --porcelain --untracked-files=all --ignore-submodules=none)"
[[ -z "$changes" ]] ||
  fail "Hub has local modifications"
commit="$(hub rev-parse HEAD)"
if [[ "$MODE" == pre-commit ]]; then
  staged="$(git -C "$REPO_ROOT" diff --cached --no-renames --ignore-submodules=none --name-only)"
  [[ "$staged" == docs/_shared ]] || fail "Stage only the Hub pointer"
  [[ "$(git -C "$REPO_ROOT" ls-files --stage -- docs/_shared)" == "160000 $commit 0"$'\t'docs/_shared ]] ||
    fail "Staged gitlink must match the checked out Hub"
fi

hub fetch --quiet --no-tags origin refs/heads/main
hub merge-base --is-ancestor "$commit" FETCH_HEAD || fail "Hub commit is not on main"
echo "[OK] Submodule checks passed for mode=$MODE"
echo "[OK] COMMIT=$commit"
