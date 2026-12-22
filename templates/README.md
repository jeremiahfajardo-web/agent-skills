# Project templates

The skills in this pack describe *how* to work: spec, plan, build, test, review, ship. A new repository still starts empty, with no rules file, no spec conventions, no CI, and nowhere for a skill's output to land. `templates/greenfield/` is that starting point: the files a new app project needs on day one to run the full lifecycle, with every rule written down, a reason behind it, and a check that enforces it where a check is possible.

It holds structure and process only, with no application code and no stack. The stack is the first decision the project's own `/spec` makes.

## Create a project

```bash
node scripts/new-project.js ../my-app --name "My App"
cd ../my-app
git init -b main
pip install pre-commit && pre-commit install
git add -A && git commit -m "chore: scaffold from agent-skills greenfield template"
```

These are bash commands (Git Bash, macOS, Linux). In Windows PowerShell 5.1, which has no `&&`, use `;` instead:

```powershell
node scripts/new-project.js ..\my-app --name "My App"
cd ..\my-app
git init -b main
pip install pre-commit; pre-commit install
git add -A; git commit -m "chore: scaffold from agent-skills greenfield template"
```

**Commit the scaffold straight to `main` as the first commit, not through a pull request.** The floor guard judges pull requests, and the scaffold names the very markers it forbids (in its own source and in the floor list of `CONSTRAINTS.md`).

The scaffolder refuses a destination that is not empty. It replaces `{{PROJECT_NAME}}` and `{{TODAY}}`, removes the template notes, and writes `scripts/floor-guard.mjs` and `scripts/quality-gate.mjs` from `skills/constraint-driven-development` at scaffold time. That way the template never holds a second copy of the skill's code that could drift. It does not touch the network or install anything.

## Day 0 checklist

1. **Install the plugin.** `.claude/settings.json` declares the marketplace and enables `agent-skills`. On other hosts, follow the setup guide in [docs/](../docs/). If you maintain your own fork of the skills, point `extraKnownMarketplaces` at it.
2. **Write the product spec.** Run `/spec`. It writes `SPEC.md`; add the lifecycle sections from `docs/spec-template.md`. The spec chooses the stack.
3. **Record the stack decision.** Write ADR-002 in `docs/decisions/`, then fill `AGENTS.md`'s *Tech stack*, *Commands* and *Project structure*.
4. **Set the quality bar.** Run `/constraints`. It fills `CONSTRAINTS.md`; mirror its *Checked by* commands in `STACK_CHECKS` at the top of `scripts/local-ci.mjs` and in the `stack` job of `.github/workflows/ci.yml`, which warns on every run until you do.
5. **Add your ecosystem to `.github/dependabot.yml`**, and fill the posture table in `docs/security-review.md`.
6. **Run `node scripts/local-ci.mjs`.** It should pass and list what it did not cover.
7. **Turn on branch protection** for `main` on GitHub, requiring `ci`, `secret-scan`, `semgrep` and `pr-checks`, so a red check blocks a merge instead of only being visible at it.

**Idea still fuzzy?** Before step 2, ask in plain words, for example "help me refine this idea: …". That routes to `idea-refine` (or `interview-me`, if you want to be questioned until the requirements are concrete). Run `/spec` once you know what you want to build.

## After Day 0

Every change goes through the same loop. The [adoption guide](../docs/adoption-guide.md#path-a--greenfield-full-lifecycle-from-day-one) explains why each step is there. The project's own `AGENTS.md` and `docs/working-agreements.md` hold the rules each step must meet.

| Step | Call | What it produces |
|---|---|---|
| Specify | `/spec <what you want>` | `SPEC.md` for the product, `SPEC-<change>.md` for each later feature, with the lifecycle sections from `docs/spec-template.md`. Stops for your approval. |
| Plan | `/plan` | `tasks/plan.md` and `tasks/todo.md`, each slice one PR of about 300 lines of app code or less, recorded in the spec's `## Slices` table |
| Build | `/build` | One slice at a time on a `feat/<name>` branch, test-first. `/build auto` runs the whole approved plan. |
| Test | `/test` | Test-driven work outside a planned slice: a failing test first, then the code. For a bug, the Prove-It pattern: a test that fails because of the bug, green after the fix |
| Check | `node scripts/local-ci.mjs` | Every local check, plus a list of what it did not cover |
| Review | `/review` | A code review of the diff; record it in the PR's `## Code review` section, which CI checks for |
| Ship | `/ship` | The launch checks, when a slice goes live |

Each PR ticks the spec's `## Status` up to the stage it reaches. When a spec is Done, the closing PR fills its `## Definition of Done` account, runs the `doc-sync` agent, and moves the spec to `docs/specs/`. Anything left over goes to `docs/open-items.md` with a cost and a trigger. Check that file before planning the next feature.

For a feature that spans several sessions, the spec and `tasks/` files are the handoff: start the next session by reading them and checking `git status` ([working across sessions](../docs/getting-started.md#working-across-sessions)).

## What is in it

| File | What it holds | Method comes from |
|---|---|---|
| `AGENTS.md`, `CLAUDE.md` | The project rules, one line each, pointing to the doc that holds the reason. `CLAUDE.md` imports `AGENTS.md`, so every host reads one copy. | `context-engineering` |
| `CONSTRAINTS.md` | The quality bar: the floor from day one, numbered dimensions once `/constraints` runs | `constraint-driven-development` |
| `docs/working-agreements.md` | How the human and the agent work, what counts as evidence, and the build process, with the reason for each rule | (project-specific by nature) |
| `docs/spec-template.md` | Lifecycle sections added to every spec: Status, Affected Surfaces, Slices with PR size, Rollback, Security Review, Smoke Test, the Definition of Done closure account | `spec-driven-development`, `planning-and-task-breakdown` |
| `docs/security-review.md` | The project's security posture, and the per-spec checklist (OWASP Top 10:2025, OWASP LLM Top 10:2026) | `security-and-hardening` |
| `docs/access-matrix.md` | Who may do what, one row per route | `security-and-hardening`, `api-and-interface-design` |
| `docs/architecture.md`, `docs/coding-style.md` | Current-state skeletons, including a security data-flow map and the error-handling rules | `documentation-and-adrs`, `code-review-and-quality` |
| `docs/decisions/` | ADRs, starting with ADR-001 | `documentation-and-adrs` |
| `docs/open-items.md` | Known issues and deferrals, each with a cost and a trigger | `planning-and-task-breakdown` |
| `docs/runbooks/` | Rollback and secrets rotation, each step marked as run or not yet run | `shipping-and-launch` |
| `docs/specs/` | Done and cancelled specs, as historical records | `spec-driven-development` |
| `docs/retired-terms.txt` | Values the project no longer uses, so a stale doc fails CI | `documentation-and-adrs` |
| `.claude/agents/doc-sync.md` | An auditor for the defects no test can fail: obligations between documents, stale claims | `documentation-and-adrs` |
| `scripts/check-docs.mjs` | Spec status order, the Done gate, retired terms | |
| `scripts/pr-size.mjs` | Lines of app code, tests and docs apart; reports, never fails | `git-workflow-and-versioning` |
| `scripts/local-ci.mjs` | Every check that can run locally, and a list of what it did not cover | `ci-cd-and-automation` |
| `scripts/floor-guard.mjs`, `scripts/quality-gate.mjs` | Written by the scaffolder from the skill | `constraint-driven-development` |
| `.github/workflows/` | `ci` (docs, floor guard, stack placeholder), `secret-scan` (gitleaks), `semgrep` (PR fails on findings it adds), `dependency-audit` (osv-scanner, on dependency changes and weekly), `pr-checks` (code-review record, PR size) | `ci-cd-and-automation`, `security-and-hardening` |
| `.github/pull_request_template.md` | What, Size, Tests (one line per bug fix), Code review, Rollback | `code-review-and-quality` |
| `.pre-commit-config.yaml`, `osv-scanner.toml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.env.example`, `SECURITY.md`, `CHANGELOG.md` | Hygiene from the first commit | `security-and-hardening`, `shipping-and-launch` |

## Design choices

- **In-flight specs stay at the repository root** (`SPEC.md`, `SPEC-<change>.md`) because `/spec`, `/plan` and `/build` read them there, and `scripts/validate-artifact-paths.js` holds the pipeline to those paths. A spec moves to `docs/specs/` when it is Done or Cancelled.
- **The template restates no skill.** Each doc records what *this project* decided and names the skill that holds the method.
- **Every gate reports what it could not judge.** The check scripts exit `2` when they cannot run, never `0`, and `local-ci.mjs` lists what it skipped.
- **Pins are deliberate.** The gitleaks, Semgrep and osv-scanner versions are pinned, and their downloads are checksum-verified. Bump them on purpose.

## Changing the template

Edit the files under `templates/greenfield/`, then run `node --test scripts/new-project-test.js`. The test scaffolds a project and runs its check scripts against passing and failing cases. Keep `scripts/new-project.js` free of dependencies.
