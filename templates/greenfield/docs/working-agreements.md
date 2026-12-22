# Working agreements

Standing rules about **how the work is done**: how decisions are put, what counts as evidence, and how the tools are run. The code rules are in [coding-style.md](coding-style.md), and the quality bar with numbers is in [CONSTRAINTS.md](../CONSTRAINTS.md). [AGENTS.md](../AGENTS.md) states every rule in a line or two and points here. This file keeps the reasons.

**How a rule gets here.** A new rule is added the day it is decided, with the date and the reason in one or two sentences. A rule with no reason gets deleted by the next person it inconveniences. A rule whose reason no longer holds should be deleted on purpose. Agent memory is kept per machine, so a rule that lives only in memory is lost on the next one. This file is the shared copy.

The skills from agent-skills carry the general method: how to write a spec, slice a plan, test, review and ship. This file adds only what is specific to this project, or what the skills leave to each project to decide.

## Decisions and discussion

- **Put open choices one at a time.** For each one, say what was built and why, give every option with its case for and against, and recommend one. Never batch several choices into one multiple-choice question. Side work can continue meanwhile.
- **In a design discussion, the human's answers are ideas to test, not decisions.** Do not record or describe them as settled until the human says they are.
- **Push back on an unsound direction, unprompted.** If a direction adds complexity it does not need, fits the data poorly, is likely to fail on edge cases, or has a better-established alternative, say so at once, say why, and offer the sounder approach.
- **Write chat replies plainly**, as to a smart colleague who does not have the spec open: plain words, short sentences, concrete numbers, no internal shorthand. Specs and code comments keep their full density.
- **Small fixes found during a build go into the open PR** when they are in files it already touches, rather than becoming open items.
- **Finish each slice to a clean handoff.** The spec, `tasks/todo.md` and the PR say what is done, what was verified against what, and what is next. The next session starts from those files, not from the conversation.

## Evidence: what counts as proof

- **Measure a spec's acceptance criteria during the build**; do not implement them on trust. For a config value, find out where it came from before deciding.
- **A quoted number is not a measured one.** Count it, or don't state it. A figure copied from an old doc is a claim about the day it was measured.
- **A green suite proves less than it looks.** Name the seam the change lives in and confirm a test crosses it. Break the change on purpose and see what fails. A change that adds a precondition (an auth gate, a required header) also needs the integration suite, not only unit tests. After an edit in many places, count the call sites of the old and the new form.
- **A run where everything skipped is not evidence.** Read the counts, not the exit code. In CI, a missing test database fails the build; it does not skip.
- **The live smoke finds what tests cannot:** anything that runs as more than one process, any command written into a doc and never run, anything that needs a real dependency at its real size. Read the smoke's output as evidence, not as confirmation.
- **Verified live is not the same as committed.** A build copies the working tree, not `HEAD`. Check `git status` and the diff before merging.
- **A file in the repo is not proof it is deployed or used.** Check before describing a config or workflow file as shipped behaviour.
- **Never accept a document's claim that work was done; read the target.** Two documents agreeing proves only that someone wrote the same sentence twice.
- **When a suite fails in a feature you did not touch, suspect shared state first**: a cached singleton, browser storage, a fixture leaking between files. Run new test files together, in both orders.

## Running the tools

- **Fetch before you report or branch.** `git fetch --prune` is the first action of any session that touches the repo, and again before `git checkout -b`. Never describe what has shipped from local refs alone. If a slice looks already built, stop and say so before writing code. A clean push of a branch name that was deleted on merge silently recreates it; it is not evidence the work is new.
- **Merge, then confirm.** Merge with one command and confirm the PR shows merged before checking out or deleting a branch. A failed merge in a chained command lets the steps after it run anyway.
- **Two sessions can share one working directory**, and the checked-out branch belongs to the directory. Check the branch before writing, and use `git worktree add` to work without moving another session's branch.
- **The secret scanner's failure can be the scanner, not a secret.** If the gitleaks hook fails with an OS error (a blocked binary, a missing file) rather than a finding, retry or fix the install. **Never reach for `--no-verify`**: CI runs the same scan, so nothing unscanned merges either way.

## The build process

Each subsection is the detail behind one line of AGENTS.md's *Lifecycle rules*, under the same name.

### Requirements

Before coding a feature, write a spec with `/spec` (`spec-driven-development`). Use `SPEC.md` for the product's first version and `SPEC-<change>.md` for each later change. Add the lifecycle sections from [spec-template.md](spec-template.md). The spec is the source of truth: update it first if the build diverges. The `/spec → /plan → /build` pipeline reads specs from the repository root (or `spec/` for a capability map), so in-flight specs live there. A spec moves to `docs/specs/` in the PR that marks it Done or Cancelled.

### Review a first draft before proposing it

When a spec's first draft is complete, read it again, top to bottom, before handing it over. Check it against the code and the template, not against your memory of writing it. Confirm each claim about current behaviour in the code on `origin/main`. Fill every template section, including `## Affected Surfaces`, `## Security Review`, `## Rollback` and `## Smoke Test`. Give each open question a recommendation. If the pass needed major edits (a claim found false, an acceptance criterion added or changed, a section rewritten), review again, and repeat until a pass needs only wording fixes. Say in the handoff how many passes it took.

_Why:_ a draft read once is checked against the author's memory, which is exactly what is wrong when a claim is wrong.

### Smaller than a feature

Known issues and deliberate deferrals that don't justify a spec go in [open-items.md](open-items.md), each with what it costs to ignore and what would trigger doing it. **Check it before planning any build.** It is where items land that would otherwise vanish: in a Done spec nobody re-reads, or owned by a spec but by no slice. Anything that needs a schema change, a new dependency or a security review is a spec, not an open item.

### Architecture

For any new service, route or job, sketch the data flow first: caller → function → external dependency → response shape. Flag decisions that affect the schema early, because schema changes get expensive once data exists. A decision that someone could reasonably re-argue later gets an ADR in [decisions/](decisions/) (`documentation-and-adrs`). Use plain code for orchestration by default. Reach for a workflow engine, state machine or agent framework only when the branching itself (retries, escalation paths, resumable state) is complex enough to pay for it, and say so in the spec.

### Slices and PR size

A spec's `## Slices` table has one row per pull request, with its estimated lines of app code (added plus removed). Tests, docs and lockfiles don't count. JSON, workflow YAML and migrations do. A PR estimated over **300** is split before the build starts, or its row names what holds it together. "One screen: the form and its validation share state" is a reason; "too much work to split" is not. The PR description carries a `Size:` line with the estimate and the actual count. `scripts/pr-size.mjs` prints the actual count locally and on the CI run's summary page. **It reports and never fails**: the size is decided when the spec divides its slices, so that is where the rule acts.

_Why:_ a whole feature in one PR is reviewed by skimming, and a skimmed review finds nothing.

### Contract before consumer

When a spec spans a server and a UI, build the **whole server slice first** (route, service, model), test it (unit and integration green, plus a live check), and only then write the UI that consumes it. Never build them in parallel or the UI first. This settles the contract (request and response shapes, event formats) before anything depends on it.

### Feature work

Branch `feat/<short-description>`. Build the happy path, then explicit error handling. Tests go alongside, per `test-driven-development`.

### Bug fixes are test-first

Before changing code to fix a bug, write a test that reproduces it and run it. It must **fail because of the bug**, with an assertion on the wrong value, status or output. A failure from an import error or a missing fixture shows only that the test could not run. Then fix the bug and run the test green. This covers every bug fixed, however it was found. It does not apply to new features. Record **one line per bug in the PR description**: the test's name, the failure line from before the fix, and that it passes after.

- **No test suite can hold it** (a CI step, a shell script, deployment config): reproduce it instead. The PR line names the exact command and its output before and after.
- **A wrong answer from a model** (if the app uses one): reproduce it with at least three rewordings, not three repeats of one wording, and add an evaluation case where one fits.

_Why:_ a test written after a fix passes whether or not the bug was ever there.

### Testing

Unit tests live in `tests/unit/` and mock external dependencies; integration tests live in `tests/integration/` and run against real ones (a test database, a local service). Run the suite before calling anything done. The floors live in [CONSTRAINTS.md](../CONSTRAINTS.md), set by `/constraints`: coverage on changed lines, and project coverage held at today's measured value. Raise a floor when coverage rises. Lowering one is an edit to CONSTRAINTS.md that shows in review, and the floor guard flags it.

### Review every code diff before merge

Any PR that touches a file other than Markdown, at any size, gets a code review: `/review` (`code-review-and-quality`) or the host's own review command, with its level named. Order: tests → `local-ci.mjs` → review the uncommitted working tree → fix → re-run the tests → live smoke → **if the smoke changed code, review again** → commit → PR. Mark new, untracked files with `git add -N` so the review sees them. What to do with each finding:

- **Critical or Required** (a bug the change adds or worsens): fix it, or dismiss it only by citing the caller, guard or test that rules it out, at `file:line`. "Looks fine" is not a reason.
- **Pre-existing:** if it is small, in files the PR already touches, and testable in the same pass, fix it here with its own test. Otherwise add it to [open-items.md](open-items.md), or write a spec if it needs one.
- **Nit:** fix it if trivial; keep no record.

Record the review in a **`## Code review`** section of the PR description: the level, the counts, what was fixed, each dismissal with its `file:line`, and where each deferred finding went. A PR that skipped the review says so there, with the reason. **CI checks the section exists** (`pr-checks.yml`), not that the review was good; that judgment happens at merge.

### Gates run locally first

`node scripts/local-ci.mjs` runs every check CI runs that can run on this machine: the doc gates, the floor guard, the PR size report, the stack's lint, type and test commands (listed at the top of the script, mirroring CONSTRAINTS.md), and the secret scan and dependency audit when those tools are installed. **It prints what it did not cover** on every run, rather than letting anyone assume otherwise. CI is the backstop, not the feedback loop.

### Floor guard

`scripts/floor-guard.mjs` is the reference implementation from `constraint-driven-development`, written into the project by the scaffolder from that skill's `references/floor-guard.md`. It reads only the lines a branch adds or removes, and fails on the five moves that lower the bar: a new suppression marker, a test made easier (skipped, deleted, an assertion removed), unfinished work (a stub, an empty catch, a to-do marker), a weakened threshold in CONSTRAINTS.md, and a new Exceptions row. It runs in `local-ci.mjs` and in CI on every PR. Markers already on `main` are left alone.

**When the move is right** (a suppression the linter genuinely gets wrong), the guard still fails, by design: loosening the bar is loud. Add a row to CONSTRAINTS.md → *Exceptions* with the rule, the path, the reason, an owner and an expiry (90 days by default), and record it in the PR's `## Code review`. The human approves the red check at merge. Tightening the bar is always silent.

**The guard judges pull requests, not the first commit.** The scaffold mentions the markers it forbids (the guard's own source, the floor list above), so commit the scaffold straight to `main` as the repository's first commit, not through a PR.

### Dependencies

`osv-scanner` (`.github/workflows/dependency-audit.yml`) runs on any PR that changes a manifest or lockfile, and weekly, because an advisory published after a merge is real for the next build. To let a finding through, add an `[[IgnoredVulns]]` entry to `osv-scanner.toml` with an `ignoreUntil` date and a `reason` that says what would fix it. Past its date the entry stops applying, so a deferral comes back on its own. Pin direct dependencies, commit the lockfile, and let Dependabot propose upgrades.

### Spec status

The spec's `## Status` boxes (`Spec → In Progress → Testing → Done`) advance **in the PR that ships the slice**, never in a later cleanup. Stages are ticked in order. **`Cancelled` is optional and terminal**: tick it when work is abandoned, leave the progress boxes as they were (they record how far the work got), and give the reason on a line starting `**Cancelled:**`. Cancelled is not parked: work that might still be built stays at its current stage with a note, or goes to open-items. `scripts/check-docs.mjs` lints the format, the order and the reason. Whether the work is really shipped is still yours to judge at merge.

### Retiring a named value

When a change replaces a shipped technology or config value (a framework, a model, a port, an environment variable), the same PR:

1. Sweeps the **current-state** docs (`AGENTS.md`, `CLAUDE.md`, `README.md`, `CONSTRAINTS.md`, `docs/` outside `docs/specs/` and `docs/decisions/`, and `.claude/`) to the new value. The "X → Y, and why" story belongs in the spec or ADR, not in the current-state docs.
2. Adds the old value to [retired-terms.txt](retired-terms.txt), so `check-docs` catches it coming back.

Specs and ADRs are historical records: never edit a Done spec or an accepted ADR to remove an old value.

_Why:_ a hand-maintained list cannot know about a new migration's old terms unless someone adds them, and a stale doc is the next session's wrong instruction.

### Re-calibrating a tuned constant

A changed model, provider, threshold, page size, timeout or budget invalidates every number tuned against the old one. The same PR re-measures them and records the result in the spec's `## Measurement` section, **including what was tried and rejected**, so a cheap-looking idea is not proposed again against existing evidence. Put each tuned constant's calibration note next to it in config.

_Why:_ a stale tuned constant is still a valid value. Nothing is out of range, nothing throws, no test fails. It can only be caught by looking.

### Rollback

Every slice fills the spec's `## Rollback` section before its build starts, and corrects it at the smoke. It has four lines: the code to revert and anything a revert does not undo; the migration's down step and what data it loses; the settings to put back; and whether the undo was tried, and how. A line with nothing to undo says `N/A — <why>`. The steps every rollback shares are in [runbooks/rollback.md](runbooks/rollback.md).

_Why:_ "what does the down migration lose?" is the question nobody asks until it is needed. A rule that applies "only if" needs someone to judge whether it applies, and that judgment is where such rules slip, so the section is filled every time.

### Re-review the spec before Done

A hard gate. Before ticking Done, re-read the whole spec against the built code and **account for every item**. Each acceptance criterion, open question and Security Review item is either ticked, or left unticked with a note saying why and where it went (deferred, out of scope, superseded, or an open-items entry). A live **smoke test** has been run and its result recorded.

- **Run the `doc-sync` agent over the spec in the same pass.** It finds what the item-by-item account cannot: obligations this spec took on that are payable in **another file**, and claims of incompleteness that are no longer true.
- **The account reads acceptance criteria, open questions and Security Review. It does not read the `## Affected Surfaces` table.** Every row there is a promise. Read that table deliberately.
- **An unticked box names a condition, not an intention.** "Revisit under load" and "decide before launch" pass a human read and never fire, because nothing satisfies them and nobody re-reads a Done spec. If it still needs doing, give it an open-items entry with a cost and a trigger, and link it.
- **Record the account in the spec's `## Definition of Done` section**, in the PR that ticks Done. A rule with nowhere to land on the working document gets skipped.
- **`check-docs` enforces the mechanical half**: a Done spec with a bare unticked box fails. It checks that a reason was written, not that it is a good one.

Then move the spec to `docs/specs/<YYYY-MM-DD>-<name>.md` in the same PR.

### Security Review

A hard gate. Every spec carries a `## Security Review` filled from the skeleton in [security-review.md](security-review.md): the OWASP Top 10 (2025), plus the OWASP Top 10 for LLM Applications (2026) if the app calls a model. Before ticking Done, every item is ticked (with how), `N/A — <why>`, or `deferred — <seam>`; none is left blank. New outbound requests (SSRF), new permissions, and anything that renders untrusted content get explicit attention rather than a blanket N/A. Cite every ID with its edition: both lists have been renumbered between editions.

### Smoke tests

A smoke step is a command, a pass criterion naming the exact value to see, and one line on what a failure would mean. Rules that keep a smoke honest:

- Every command was run **exactly as written**, by copy and paste. Running an equivalent proves the feature and silently skips the doc.
- Every negative check has a positive control, or it passes when it never ran. "Expect no output" and "the command failed to look" read the same.
- The command must actually print the value the pass line names.
- No `<placeholder>` in a command and no password on a command line.
- Prove a config change reached the running process before measuring anything.
- State what was not covered.

## This machine and others

- **Warn before a change that affects another machine or environment**: ports, committed config, shared branches, force-pushes, machine-specific paths. `.env` is per machine, so differences there are expected.
