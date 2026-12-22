<!-- template-note -->
> **Template file.** This is the rules file that agent-skills' `scripts/new-project.js` copies into a new project. It does not apply to work on the agent-skills repository itself. The scaffolder removes this note.
<!-- /template-note -->
# {{PROJECT_NAME}}: rules for coding agents

Every agent host reads this file; Claude Code reads it through `CLAUDE.md`. Each rule here is one or two lines. The detail and the reason behind it live in the doc that owns the topic:

- **[docs/working-agreements.md](docs/working-agreements.md)**: how the human and the agent work, what counts as evidence, and the build process behind every line under *Lifecycle rules*, under the same names. **Read it at the start of a session.**
- **[CONSTRAINTS.md](CONSTRAINTS.md)**: the quality bar, with numbers and the command that checks each. Read it before writing code. Do not weaken it to make a change pass.
- **[docs/spec-template.md](docs/spec-template.md)**: the sections every spec carries on top of the `spec-driven-development` format.
- **[docs/architecture.md](docs/architecture.md)**, **[docs/coding-style.md](docs/coding-style.md)**, **[docs/security-review.md](docs/security-review.md)**, **[docs/open-items.md](docs/open-items.md)**, **[docs/decisions/](docs/decisions/)** (ADRs).

## Overview

<What the app is, who it is for, and the one outcome that matters. Two or three sentences. Fill in from the approved SPEC.md.>

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | <framework, version> |
| Backend | <language, framework, version> |
| Database | <engine, version; migration tool> |
| Auth | <how users sign in; where roles are checked> |
| Hosting | <where it runs; how it deploys> |

Each choice that was weighed against an alternative has an ADR in `docs/decisions/`.

## Commands

Exact commands, with flags. An agent runs these verbatim, so keep them true.

| Purpose | Command |
|---|---|
| Install | `<command>` |
| Run locally | `<command>` |
| Lint and format | `<command>` |
| Type check | `<command>` |
| Unit tests | `<command>` |
| Integration tests | `<command>` |
| **Every local check** | `node scripts/local-ci.mjs` |

## Project structure

```
src/                  → application code            <adjust when the stack is chosen>
tests/unit/           → unit tests
tests/integration/    → integration tests
docs/                 → current-state docs (architecture, style, security, runbooks)
docs/decisions/       → ADRs, append-only
docs/specs/           → specs that reached Done or Cancelled, historical records
SPEC.md, SPEC-*.md    → specs in flight (the /spec → /plan → /build pipeline reads them here)
tasks/                → plan.md and todo.md for the work in flight
scripts/              → project tooling: local-ci, check-docs, pr-size, floor-guard
```

## Lifecycle rules

The agent-skills commands run the lifecycle: `/spec` → `/plan` → `/build` → `/test` → `/review` → `/ship`, plus `/constraints` for the quality bar. One line per rule. The detail is in working-agreements.md → *The build process*, under the same name.

- **Requirements:** a spec before code: `SPEC.md` for the product, `SPEC-<change>.md` for each later change, with the extra sections in docs/spec-template.md. The spec is the source of truth. If the build diverges, update the spec first.
- **Review a first draft before proposing it:** re-read it against the code and the template. Repeat while a pass needs major edits, and say how many passes it took.
- **Smaller than a feature?** It goes in [docs/open-items.md](docs/open-items.md) with a cost and a trigger. **Check that file before planning any build.** A schema change, a new dependency or a security review makes it a spec.
- **Architecture:** sketch the data flow first and flag schema-affecting decisions early. A decision someone could re-argue later gets an ADR.
- **Slices and PR size:** the spec's `## Slices` table estimates each PR's lines of app code. A PR over 300 is split, or its row names what holds it together. The PR carries a `Size:` line. CI reports the size and never fails on it.
- **Contract before consumer:** the server side of a slice is built, tested and smoked before the UI that consumes it.
- **Feature work:** branch `feat/<short-description>`. Build the happy path, then explicit error handling, with tests alongside (`test-driven-development`).
- **Bug fixes are test-first:** a test that fails *because of the bug* before the fix and passes after. One line per bug in the PR. With no suite, give the command and its output before and after.
- **Testing:** run the suite before calling anything done. A run where everything skipped is not evidence. Coverage floors live in CONSTRAINTS.md; raise them, never quietly lower them.
- **Review every code diff before merge:** a PR touching any non-Markdown file gets a code review (`/review`), and the result goes in the PR's `## Code review` section. To dismiss a finding, fix it or cite the `file:line` that rules it out. CI checks the section exists.
- **Gates run locally first:** `node scripts/local-ci.mjs` before saying done. It prints what it did not cover. CI is the backstop.
- **Floor guard:** a PR that adds a suppression marker, a skipped test, a stub, a removed assertion or a weaker threshold fails `scripts/floor-guard.mjs` (`constraint-driven-development`). Fix the code. If the move is right, add an owned, dated row to CONSTRAINTS.md → *Exceptions* and let the human approve the red check at merge.
- **Dependencies:** `osv-scanner` runs in CI on any PR that changes a manifest, and weekly. To let a finding through, add a dated, reasoned `[[IgnoredVulns]]` entry in `osv-scanner.toml`.
- **Secrets:** gitleaks runs as a pre-commit hook and in CI. **Never `--no-verify`.**
- **Re-calibrating a tuned constant is part of Definition of Done:** a changed model, provider, threshold, timeout or budget means re-measuring, recorded in the spec's `## Measurement` section, rejections included.
- **Smoke tests:** every step is a command run exactly as written, a pass line naming the value to see, and what a failure means. Every negative check has a positive control.
- **Rollback:** every slice fills the spec's `## Rollback` before its build starts. Shared steps: [docs/runbooks/rollback.md](docs/runbooks/rollback.md).
- **Spec status is part of Definition of Done:** the `## Status` boxes advance in the PR that ships the slice, in order. `Cancelled` is terminal and needs a `**Cancelled:**` reason. `check-docs` lints this.
- **Retiring a named value is part of Definition of Done:** sweep the current-state docs to the new value and add the old one to `docs/retired-terms.txt`. Never edit a Done spec or an accepted ADR.
- **Re-review the spec before Done (hard gate):** every acceptance criterion, open question and Security Review item is ticked, or annotated with a *condition* (not an intention). Read the `## Affected Surfaces` table deliberately. Run the doc-sync agent. Record the account in the spec. Then move the spec to `docs/specs/`.
- **Security Review is part of Definition of Done (hard gate):** every item of the skeleton in [docs/security-review.md](docs/security-review.md) is ticked, `N/A — <why>` or `deferred — <seam>`. Cite each ID with its edition.

## Boundaries

- **Always:** run `node scripts/local-ci.mjs` before saying done; validate input at the boundary; resolve records by id, never by a display string; keep docs in step with the code in the same PR.
- **Ask first:** schema changes, a new dependency, CI or `CONSTRAINTS.md` changes, anything touching auth or permissions, anything that affects another machine or environment.
- **Never:** commit secrets or read `.env`; `--no-verify`; weaken `CONSTRAINTS.md` to get a change through; edit a Done spec or an accepted ADR (write a new one that supersedes it); rewrite `main`.

## Gotchas and known constraints

<Add each trap the day it bites: what it looks like, what it really is, and what to do. One or two lines here; the reason and the date go in working-agreements.md.>

- **Fetch before you report or branch (hard gate):** run `git fetch --prune` first in any session that touches the repo, and again before `git checkout -b`. Local refs are not evidence of what has shipped; the spec on `origin/main` is. If a slice looks already built, stop and say so.
