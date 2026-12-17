## What and why

<One paragraph: what this PR changes and why. Link the spec and the slice.>

Spec: <SPEC-<change>.md, slice N — or "none: <why it needs no spec>">

Size: estimated ~<n> / actual <n> lines of app code <!-- from the pr-size check; over 300, say what holds it together -->

## Tests

- <What was run, against what, with the counts. "All passed" without counts is not evidence.>
- Bug fixes, one line each: `<test name>` failed before the fix with `<failure line>`; passes after.

## Code review

<!-- Required when this PR changes any file other than Markdown; CI checks this section exists. -->
- Level: <the review command and level used>
- Findings: <n> critical/required, <n> pre-existing, <n> nit
- Fixed: <what>
- Dismissed: <finding — file:line that rules it out>
- Deferred: <finding → open-items entry or spec>

## Rollback

<From the spec's `## Rollback` for this slice, or `N/A — <why>`.>

## Checklist

- [ ] `node scripts/local-ci.mjs` passes; anything it did not cover is named above
- [ ] The spec's `## Status` advanced in this PR, and its Slices row is current
- [ ] Docs describe the new current state (and retired terms are in `docs/retired-terms.txt`)
- [ ] Smoke test run on the running app, result recorded in the spec
