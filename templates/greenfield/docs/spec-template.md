# Spec template: the lifecycle sections

`/spec` (`spec-driven-development`) writes the spec's core: Objective, Tech Stack, Commands, Project Structure, Code Style, Testing Strategy, Boundaries, Success Criteria, Out of Scope and Open Questions. That skill owns the format and the approval gate, and this file does not repeat it.

This file adds the sections that carry a spec **through** the build to Done: where it stands, how it is sliced into PRs, how each slice is undone, how it was secured, how it was smoked, and how Done was judged. Add them to every `SPEC.md` and `SPEC-<change>.md`. A section that does not apply says `N/A — <why>`; it is never deleted, so a reader can tell "considered" from "forgotten".

`scripts/check-docs.mjs` lints the `## Status` line and, on a Done spec, the unticked boxes under Success Criteria, Acceptance Criteria, Open Questions and Security Review.

Copy everything below the line into the spec, under the sections `/spec` wrote.

---

## Status
[ ] Spec  [ ] In Progress  [ ] Testing  [ ] Done  [ ] Cancelled

_Last updated: <YYYY-MM-DD> — <one-line note>_

<A bare line, not a list item. Boxes tick in order, in the PR that reaches each stage.
Cancelled is terminal, not a fifth stage: tick it only when the work is abandoned, leave
the progress boxes as they were, and add a line starting `**Cancelled:**` with the reason.
Do not carry a placeholder `**Cancelled:**` line: the lint would accept it as the reason.>

## Acceptance Criteria
<If `/spec` wrote Success Criteria as a checklist, this section is that list; don't keep two.
Each item is specific, testable from the user's side, and independently verifiable.
Include error and edge-case behaviour, not only the happy path.>
- [ ] <behaviour>

## Affected Surfaces
<Every route, job, table, screen, config key and doc this touches. Each row is a promise that
the Done review must check by reading this table, because no box tracks it.>

| Surface | Change | Owner of the change |
|---|---|---|
| <route / table / screen / doc> | <added / changed / removed> | <this spec, slice N> |

## Data Flow
<Entry point to storage and back: `Caller → function() → dependency → response shape`.
Mark each trust boundary the data crosses.>

## Slices
<One row per pull request. Estimate lines of app code, added plus removed. Tests, docs and
lockfiles don't count; JSON, workflow YAML and migrations do. A PR estimated over 300 is split
before the build starts, or the row says in one line what holds it together. Keep State
current as each PR merges; the PR's `Size:` line gives the actual count.>

| Slice | What it ships | Est. app code | State |
|---|---|---|---|
| 1 | <what> | ~<n> | not started |

## Schema Impact
<Tables or columns added or changed; the migration; whether it is destructive. Or `None.`
Every user-owned table carries an owner id and a soft-delete column unless a reason says otherwise.>

## Rollback
<Filled for every slice before its build starts, corrected at its smoke. Shared steps are in
docs/runbooks/rollback.md; write only what is specific to this slice.>

### Slice 1
- **Code:** <the merge commit to revert; anything a revert does not undo (a file written, an email sent, rows the old code cannot read)>
- **Schema:** <the migration; what its down step drops and which data that loses; whether it refuses while rows use it. Or `N/A — no migration`>
- **Settings:** <environment variables or stored settings to put back. Or `N/A — <why>`>
- **Tried:** <how the undo was tried: a test that runs the down step, a revert on a scratch environment. Or `not tried — <why>`>

## Edge Cases and Error Handling
- <condition>: <status, message, side effects>

## Security Review
<Paste the skeleton from docs/security-review.md. For every item: tick it with one line on
how, or `N/A — <why>`, or `deferred — <seam>`. None blank. Cite each ID with its edition.>

## Measurement
<Only when the change tunes a number (a threshold, a timeout, a page size, a model): what was
measured, on what data, the result, and what was tried and rejected. Otherwise `N/A — <why>`.>

## Smoke Test
<A check by hand on the running app, so live verification is traceable and repeatable. State
once where the commands run from. For each step:>

**1 — <what this step proves, not what it types>.**

    <copy-pasteable command>

Pass: <the exact value, row or status to see>. <What a failure would mean, if not obvious.>

- **Negative check:** <break a dependency; expect graceful degradation. With a positive control.>
- **Result:** <PASS or FAIL, the date, and the numbers seen. Name any step that could not be run as written.>
- **What the smoke found that the tests did not:** <fill in after the run; "nothing" is a real answer.>

## Open Questions
- [ ] <question> — Recommendation: <option and why>

<At Done every box here is ticked or annotated. Write the note as a CONDITION, not an
intention: if it still needs doing, it gets an entry in docs/open-items.md with a cost and a
trigger, linked from the box.>

## Definition of Done: closure account
<Filled in the PR that ticks Done. One paragraph, so a reader can tell whether Done was judged
or merely typed. State: (1) how many acceptance criteria are ticked and how many are not;
(2) where every unticked item went, by name; (3) that the smoke was run, its result, and what it
found; (4) that the doc-sync agent ran and what it changed.>
