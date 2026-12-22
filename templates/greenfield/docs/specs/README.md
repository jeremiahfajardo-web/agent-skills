# Done and cancelled specs

Specs move here from the repository root in the PR that ticks `Done` or `Cancelled`, renamed `<YYYY-MM-DD>-<name>.md` (the date it closed). In-flight specs stay at the root, as `SPEC.md` or `SPEC-<change>.md`, because the `/spec → /plan → /build` pipeline reads them there.

**These are historical records.** Never edit one to bring it up to date: not to remove a retired term, not to fix a claim a later change made false. A later change writes its own spec, and current-state docs say what is true now. `check-docs` does not read this folder for retired terms, by design.

It does still lint the `## Status` line and the Done gate on every spec here, so a spec cannot be archived with an unaccounted box.

Nobody re-reads a Done spec for open work, so anything still open goes to `docs/open-items.md` before the spec moves here.
