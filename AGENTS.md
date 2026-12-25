# AGENTS.md

## Next.js agent rules

The version-matched Next.js agent-rules block lives in `apps/web/AGENTS.md`,
next to the `next` package it references (`node_modules/next/dist/docs/` does not
resolve from the repo root in this monorepo). `next dev` writes and refreshes
that block, so run `vp run dev` once after a Next.js upgrade to update it. Read
`apps/web/AGENTS.md` before writing code in `apps/web`.

## Agent skills

### Testing

For testing changes, follow `docs/agents/testing-principles.md` in addition to repository-specific commands and framework guidance.

### Issue tracker

Issues and PRDs for this repo live as GitHub issues; use the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default canonical triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single-context layout with root `CONTEXT.md` and `docs/adr/`. See `docs/agents/domain.md`.

### Linting

After making UI changes, run `vp run check:lint` and fix all errors. Design-system
contracts live in `.oxlintrc.tailwind.json` (`shadcn/*` rules).

### Fallow

Follow [docs/fallow.md](docs/fallow.md) for code-health gates and upgrade reviews.
For every Fallow Renovate PR, read the intervening upstream changelog and current
docs, evaluate new capabilities that would benefit this repository, and adopt
supported improvements to configuration, analysis, and agent workflows. Verify
the staged audit, coverage-backed full gate, and PR feedback setup; a dependency
bump and passing checks alone are not a complete upgrade review.

Repository policy takes precedence over the generated defaults below: `hk`
owns Git hooks, so agent installation skips hooks. `.fallowrc.json` already sets
`audit.gate: all`; only the separate PR review Action uses `new-only`. Runtime
errors must fail verification, never count as a successful audit.

---

<!-- fallow:setup-hooks:start -->
## Fallow checks

Use fallow for code-quality, cleanup, and setup tasks in this repository. Fallow checks the changed code before each `git commit` and `git push`. `fallow setup agent install` adds a `PreToolUse` hook for Claude Code and Codex and a `beforeShellExecution` hook for Grok Build (formerly Cursor). Each hook blocks the command when the verdict is `fail`. When no hook runs the gate, run `fallow audit --format json --quiet --explain --gate-marker agent` before each commit and push. If the verdict is `fail`, fix the reported findings before you try again. A JSON runtime error such as `{ "error": true, ... }` does not block, unless `FALLOW_GATE_STRICT=1` is set.

Audit defaults to `gate=new-only`: only findings introduced by the current changeset affect the verdict. Inherited findings on touched files are reported under `attribution` and annotated with `introduced: false`, but do not block the commit. Set `"audit": { "gate": "all" }` in `.fallowrc.json` to gate every finding in changed files.

The `fallow` skill has the task map and the rules for edits, cleanup, and complexity findings. `fallow setup agent install` writes that skill. Without skills, read the same task map from `fallow schema` (`task_matrix`).
<!-- fallow:setup-hooks:end -->
