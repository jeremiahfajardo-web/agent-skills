# Runbook: rolling back a shipped slice

The steps every rollback shares. A spec's `## Rollback` section says what is specific to each slice: what its down migration loses, which settings to restore, and whether the undo was tried. Read that section first; it is the part this page cannot know.

**Each step says whether it has been run.** A command in a doc that nobody has run is a guess, so mark the untried ones, and give each untried one an open-items entry until it has been run once.

## 1. Decide: undo, or fix forward

- **Undo** when the slice is wrong as a whole, or broken in a way that cannot wait for a fix.
- **Fix forward** (a new PR) when the fault is small and the slice is otherwise right. This keeps the data the slice has written since it shipped, which an undo may lose.

## 2. Revert the code

Revert the slice's merge commit in a new branch and PR. Never rewrite `main`.

```bash
git fetch --prune
git checkout -b revert/<short-description> origin/main
git revert -m 1 <merge-commit-sha>
```

A revert of a code PR is a code PR: it gets a code review and a `## Code review` section like any other.

_Run before:_ <not yet / yes, YYYY-MM-DD>

## 3. The schema

Run the migration's down step **before** deploying the reverted code, while the migration file still exists in the deployed version:

```bash
<migration tool's downgrade command, e.g. one revision back>
```

If the down step refuses, or would lose data that must be kept, restore from the backup taken before the migration instead, and accept that this loses every write since the backup.

_Run before:_ <not yet / yes, YYYY-MM-DD>

## 4. Deploy

```bash
<the deploy command for the reverted commit>
```

_Run before:_ <not yet / yes, YYYY-MM-DD>

## 5. Settings

Put back the environment variables and stored settings the slice's `## Rollback` lists, in every environment that runs it.

## 6. Check it

Run the slice's smoke test's negative steps: what the slice added should be gone, and what it changed should behave as before. Record the rollback in the spec's `## Rollback`, with the date and what was checked.
