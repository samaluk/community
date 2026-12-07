#!/usr/bin/env bash
set -euo pipefail

root=$(git rev-parse --show-toplevel)
cd "$root"
head=$(git rev-parse --verify HEAD)
tree=$(git write-tree)
if [[ "$tree" == "$(git rev-parse "$head^{tree}")" ]]; then
  exit 0
fi

while IFS= read -r variable; do
  unset "$variable"
done < <(git rev-parse --local-env-vars)

mkdir -p .fallow
scratch=$(mktemp -d "$root/.fallow/staged.XXXXXX")
snapshot="$scratch/worktree"
cleanup() {
  cd "$root"
  if [[ -f "$snapshot/.git" ]]; then
    git worktree remove --force "$snapshot"
  fi
  rmdir "$scratch"
}
trap cleanup EXIT

git worktree add --quiet --detach --no-checkout "$snapshot" "$head"
git -C "$snapshot" read-tree "$tree"
git -C "$snapshot" checkout-index --all
cd "$snapshot"

pnpm install --offline --frozen-lockfile
pnpm exec vp run fallow audit --base HEAD --quiet
