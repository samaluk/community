# Fallow

Fallow checks dead code, duplication, code health, and architecture boundaries.
The CLI, type-aware companion, and GitHub Action are pinned together
and updated by Renovate. Declare `fallow-type-aware` as a direct devDependency at exactly the
same version as `fallow`: the CLI does not install this optional companion, but
our complete type-aware gates require it. The Action provisions its own companion;
that does not satisfy local scripts or the separate full-gate job.
The strict gate established in [issue #264](https://github.com/samaluk/community/issues/264)
uses no baselines or regression allowances. The full gate blocks every remaining
clone group. `--fail-on-findings` promotes warnings according to each analysis's
gate. Intentional duplication needs a documented, content-and-count-specific
exception.

## Gates

| Surface | Command | Scope |
|---|---|---|
| pre-commit | `vp run fallow:staged`, separate `vp run fallow:staged:branch` and `vp run fallow:health:staged` | Strict index-snapshot audit, branch-relative audit, and staged-hunk health check |
| pre-push / `hk check` | `vp run test:coverage && vp run fallow:ci` | Strict changed-code audit plus full repository analysis using fresh coverage |
| CI — `Test with coverage` | `vp run test:coverage` | Unit suite; produces the shared coverage artifact |
| CI — `Fallow gate` | `vp run fallow:ci` | Same covered gate as local checks |
| CI — `Fallow PR review` | Official Action, `audit`, `gate: new-only` | Sticky summary, Check Run, and inline feedback, independent of the full gate |

`hk` is the only hook manager. CI runs on pull requests; job names match the
required checks on `master`.

The staged script materializes the Git index in a temporary worktree, installs
the staged lockfile from the local pnpm store, and audits against `HEAD`. It
includes staged new files and ignores unstaged edits. The separate health
script forces canonical `a/` and `b/` diff
headers and disables external diff drivers so Git preferences cannot silently
empty its staged-hunk scope.
The separate branch-relative audit retains the previous `--diff-stdin` check:
the staged audit compares only with `HEAD` and can miss an unused dependency
whose manifest declaration was added in an earlier branch commit. The old
branch-relative check must remain mandatory alongside the index-snapshot audit.
The audit uses the default test-file complexity exemption. Standalone health
with `--fail-on-findings` keeps those findings blocking on staged hunks, using
the same thresholds and exclusions. During pre-commit, `hk` stashes unstaged
work before all staged checks.
Running the health script directly analyzes the current working tree scoped to
staged hunks; run it through `hk run pre-commit` for index-only isolation.

Fallow's native staged audit reuses the checkout's installed dependencies.
The frozen install matches the staged lockfile and provides the Payload
GraphQL peer metadata and complete type evidence inside the snapshot. Complete
type-aware analysis remains required for both projects, including the real
`vite-plus/test/globals` types, alongside the unchanged real typecheck, branch audit,
and staged health gates. Verify both staged and branch snapshots when upgrading;
never disable type completeness or remove test globals to make the audit pass.

## Coding agents

Use the official [agent installer](https://fallow.tools/docs/integrations/agents/)
and [package-backed skill pointers](https://fallow.tools/docs/integrations/agent-skills/):

```bash
pnpm install --frozen-lockfile
pnpm exec fallow setup agent install --harness codex --harness claude --without hooks --without mcp --dry-run
pnpm exec fallow setup agent install --harness codex --harness claude --without hooks --without mcp
pnpm exec fallow setup agent status --format json --quiet
```

Commit the generated `AGENTS.md` guide and the `fallow` and `fallow-setup`
pointers under `.agents/skills/` and `.claude/skills/`. Delete the `CLAUDE.md`
import that the installer creates: Claude Code reads `AGENTS.md` directly.
They read the version-matched instructions in `node_modules/fallow/skills/`
instead of vendoring copies. The skill contains the task map, also available
through `fallow schema` under `task_matrix`. Install dependencies before running the installer
so it selects pointer form. The initial migration used `--force` to replace
the old unmanaged skill; ordinary refreshes do not need it.

Skip agent hooks because `hk` already owns the commit and push gates; do not
install a second hook manager or duplicate agent commit gate. Skip MCP changes
because the existing `.mcp.json` already runs the local `pnpm exec fallow-mcp`.
No shared configuration or another project's setup is required.

The required full-gate job checks `setup agent status`, independently of the coverage
producer and PR feedback job. Stale pointers block merging without preventing
tests or new-only review feedback from running. Status is informational,
so CI validates its JSON: all five committed guide/skill surfaces must be
`installed`, and no surface may be `stale`. Absent optional hooks/MCP surfaces
and the existing unmanaged MCP registration are intentional. After every
Fallow upgrade, rerun the installer and commit its refreshed pointers.

## Commands

```bash
vp run test:coverage          # Generate coverage/coverage-final.json first
vp run fallow:ci              # Alias of fallow:full, used by hooks and CI
vp run fallow:full            # Changed-code audit, then combined full scan
vp run fallow:staged          # Index-snapshot audit with a frozen dependency install
vp run fallow:staged:branch   # Retained branch-relative staged audit
vp run fallow:health:staged   # Separate strict health check of staged hunks
hk run pre-commit            # All staged gates, with unstaged changes stashed by hk
vp run fallow:dead-code       # Strict dead-code and architecture analyses in one pass
vp run fallow:dupes           # Standalone duplication analysis
vp run fallow:health          # Standalone coverage-aware health analysis
```

The full gate uses Fallow's combined command for the whole-project analyses.
The audit takes `--coverage`. The combined run reads `FALLOW_COVERAGE`.

```bash
fallow audit --coverage coverage/coverage-final.json && \
FALLOW_COVERAGE=coverage/coverage-final.json fallow --fail-on-findings
```

Keep the audit: its changed-code verdict also covers duplication and styling.
The combined command scans the whole repository, including untouched files.
Keep the default human output for this gate: it prints the failure summary that
names the blocking findings. Use JSON for inspection, not as a drop-in
replacement for this command's blocking output.

Use the CLI directly for inspection and cleanup instead of adding script aliases:

```bash
pnpm fallow config show
pnpm fallow config show --resolved --for audit # Effective policy and its sources
pnpm fallow doctor
pnpm fallow setup type-aware status
pnpm fallow project info --entry-points --plugins
pnpm fallow project boundaries
pnpm fallow setup recommend
pnpm fallow setup recommend --root apps/web # Inspect workspace-specific stack facts
pnpm fallow dead-code --only-rules namespace-escape
pnpm fallow architecture                 # Cycles, boundaries, and policy violations
pnpm fallow security                     # Advisory candidates, requiring review
pnpm fallow project suppressions
pnpm fallow fix --dry-run --format json > fallow-plan.json
pnpm fallow fix --plan fallow-plan.json   # Apply the reviewed plan
```

## Configuration

[`.fallowrc.json`](../.fallowrc.json) keeps project-specific policy and exceptions:

- Type-aware analysis requires complete evidence for the application and test
  projects. `apps/web/tsconfig.fallow.json` and `apps/web/tsconfig.fallow.tests.json`
  inherit the ordinary projects' file scope and compiler options. Their shared
  paths config declares the Membership Verification API for Fallow's signature
  coupling scan using its package-name mapping. The Next.js verification route
  and the test suite both call `verifyRoute.ts` and `memberships.ts` through
  their existing imports. TypeScript path maps replace inherited maps, so keep
  the existing aliases in the shared config aligned with `apps/web/tsconfig.json`.
  Next.js, `vp test`, and `tsc` use their ordinary project configs.
- `audit.gate: all` blocks findings on changed code. The PR feedback job
  explicitly uses `new-only` and best-effort types; the full gate remains strict.
- Unused files are errors so both staged audits block unreachable source files.
  Private type leaks, stale suppressions, and missing suppression reasons are
  also errors. Coverage gaps use warning severity for exploratory analysis. The
  strict full gate also blocks those warnings.
- Coverage gaps measure static imports from test files. Istanbul coverage
  supplies measured CRAP scores. Playwright reaches Next.js routes and their
  component trees over HTTP, and the Payload CLI loads the migration registry.
  The coverage-gap overrides name those files and document the corresponding
  runtime boundaries. All other Fallow analyses still inspect those files.
- Payload config remains an explicit runtime entry. The local database URL
  resolver is a support entry because a developer shell script invokes it.
  Fallow discovers the fixture seeder through its Playwright setup import.
  Fallow explicitly excludes generated Payload files and picks up Playwright's
  report and test output exclusions from `apps/web/.gitignore`. It analyzes
  E2E source with its helper imports.
- E2E assertion workflows have a documented local CRAP exemption because unit
  coverage does not instrument Playwright. Cyclomatic and cognitive checks
  still apply. Production code and E2E helpers retain normal health thresholds.
- Fallow reads the secondary Oxlint configs named by `--config` in package
  scripts and credits their plugins. It credits shadcn through the
  `shadcn/tailwind.css` import and Playwright through its imports.
- The `pg_dump` binary exception covers the PostgreSQL client the baseline
  migration script uses when it cannot use Docker. Keep the `unlisted-binary`
  rule enabled for every other command. The env pull scripts use the `vercel`
  binary from the web workspace's dev dependencies.
- Vendored shadcn/Base UI primitive exports remain available. Reviewed clone
  exceptions cover upstream primitives, declarative detail-route wiring around
  the shared document component, and intentional stylesheet patterns. Their
  fingerprint and occurrence-count keys report changed content or counts again.
  `duplication.ignoredClones` accepts intentional clones with 16-digit
  fingerprints and exact occurrence counts. Verify source ranges and counts
  before migrating a key. Drop keys with no reported clone group.
- Duplication uses loose normalization with inconsistent renames allowed to
  preserve the v3 semantic scan. The floor is 8 lines and 60 tokens, and near
  matches are advisory. The scan retains the v3 file scope, including symlinks
  and test support files outside the four original test exclusion patterns.
- Ten repository-specific architecture zones enforce dependency direction and
  require every source file to belong to a zone, with explicit exemptions.
  Tests may import scripts for environment loading and fixture setup.

Fallow discovers pnpm workspaces and Next.js entries automatically. Defaults
already supply two-occurrence duplication detection, ignored import wiring,
framework-managed entry exports, and health thresholds of cyclomatic 20,
cognitive 15, CRAP 30, and unit size 60. These need no duplicated config.

## Coverage in CI

[The workflow](../.github/workflows/fallow.yml) uploads coverage once and exposes
the producing checkout's absolute path as a job output. The full gate passes
that path through `FALLOW_COVERAGE_ROOT`; the review Action uses `coverage-root`.
Fallow rebases Istanbul paths to the consuming checkout itself, so the artifact
needs no rewriting, including when jobs use different checkout directories.

Both analysis jobs install workspace dependencies through the existing toolchain
setup action. Installing the CLI and its companion alone does not provide the
project dependencies needed for framework plugins and type resolution; without
them the review can report `node-modules-missing` and misleading findings.
The official Action adds npm's resolved global `bin` directory to `GITHUB_PATH`
as needed so analysis and feedback use the CLI it installed and verified.

The official Action posts the sticky summary and inline review comments using
`pull-requests: write` and `checks: write`. Keep `review-comments: true` and
`review-guidance: true`; use the Action's default token handling rather than a
`branded-token: false` override or a custom review-posting workaround. Verify
the Action's render/post-review steps and the resulting feedback on each
upgrade PR. A clean diff may have no inline findings to post.

Local coverage already refers to the current checkout. The covered gates name
the input explicitly so a missing report fails. Staged audits can run without
a coverage file. The PR Action passes `--type-aware-require best-effort` via
`args`. The full gate uses the `complete` policy in `.fallowrc.json`.

## Reviewing Renovate updates

Every Fallow update is an opportunity to improve the setup and the codebase.
The reviewing agent should use the installed and proposed dependency pins to
identify the upgrade range, without adding release-specific claims to this guide.

1. Read the [upstream changelog](https://github.com/fallow-rs/fallow/blob/main/CHANGELOG.md)
   for every intervening release and consult the current
   [adoption](https://fallow.tools/docs/adoption/),
   [configuration](https://fallow.tools/docs/configuration/overview/), and
   [CI integration](https://fallow.tools/docs/integrations/ci/) docs. Resolve
   commands and flags from the candidate CLI's `--help`, `schema`, and
   `schema config`. Docs on the default branch can describe newer behavior.
2. Keep the npm dependency, lockfile, semantic companion, and digest-pinned
   GitHub Action aligned. Install with the frozen lockfile and run `doctor`,
   `config show`, `setup type-aware status`, and `project info --entry-points
   --plugins`. Run `setup recommend` at the root and in the web workspace.
   Check detected facts against the repository. Its proposals can assume generic
   entry conventions that do not fit a routed Next.js app. Preserve
   project-specific policy.
3. Evaluate new rules, framework detection, type-aware evidence, architecture
   analysis, duplication handling, coverage support, CI feedback, and agent
   integration for concrete benefits here. Adopt supported improvements and
   remove workarounds that native detection now replaces. Trial optional
   heuristics before making them policy. Keep `hk` responsible for Git hooks;
   inspect agent-install plans before introducing another gate. Keep telemetry
   and continuous/cloud monitoring opt-in.
4. Reproduce gate failures with the candidate CLI and inspect structured output
   (`--format json --quiet --explain`, including `kind` and `gate_outcomes`).
   Trace imports, exports, and dependencies before removing code. Fix genuine
   findings; repair missing framework/config discovery for false positives.
   If clone fingerprints change, review every affected group and its locations
   before replacing an exception. Never copy replacement keys blindly, add a
   blanket source exclusion, raise thresholds, or baseline findings just to
   make the update pass. Keep complete type-aware analysis mandatory.
5. Generate fresh coverage and run `vp run fallow:ci`, the standalone analyses,
   and a representative staged change through `vp run fallow:staged`.
   Verify added lines reach the staged audit, an intentionally unused staged
   file fails, an over-threshold staged test/helper fails, and pre-commit checks
   the index with unstaged work stashed.
   The covered full gate must use the current checkout. Exercise cross-checkout
   coverage rebasing and the Action's
   changed-code audit options when those integrations change. Run lint,
   typecheck, formatting, and tests appropriate to any resulting code changes.
   Missing coverage or an invalid setup must fail; remaining findings must
   retain their intended blocking behavior.
6. Record what was adopted, which workarounds were removed, validation evidence,
   and why relevant new capabilities were left unused in the PR review. Update
   this guide and configuration comments when policy or workflows change,
   keeping guidance applicable to the next upgrade.
