#!/usr/bin/env bash
set -euo pipefail

root="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [[ -z "${root}" ]]; then
  echo "setup-hk: run inside a git repository" >&2
  exit 1
fi
cd "$root"

if ! command -v hk >/dev/null 2>&1; then
  echo "setup-hk: hk not found — run mise install to install the pinned version" >&2
  exit 1
fi

# Validate the required hk version and config before changing installed hooks.
hk validate

# Drop the include.path the old scripts/setup-githooks.sh wrote. It points at
# .githooks/mbqb.config or .githooks/community.config, which are deleted by the
# hk migration; the dead entries are fatal on older gits (and stale cruft on
# newer ones). --fixed-value matches only those exact values, leaving any other
# include.path entries untouched.
git config --local --fixed-value --unset-all include.path '../.githooks/mbqb.config' 2>/dev/null || true
git config --local --fixed-value --unset-all include.path '../.githooks/community.config' 2>/dev/null || true

# Use mise for the tools even when Git runs outside an activated shell.
hk install --mise

echo "Pre-commit fixes staged files with Vite+, then runs typecheck, Fallow, React Doctor and unit tests."
echo "Pre-push runs typecheck, React Doctor, a local build and the covered Fallow gate."
echo "Full verification: hk check --all. Staged fixes: hk fix --stage."
