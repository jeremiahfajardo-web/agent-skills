# Open items: known, unscheduled, not lost

Small known issues and deliberate deferrals that do **not** justify a spec yet.

**Why this file exists.** An item disappears in two ways. Either it lives in a spec that is now Done, and nobody re-reads a Done spec looking for open work. Or it is owned by a spec but by no slice, so it never appears in a build plan. This file is where both go instead.

**What this file is not.** Not a spec, and not a promise. An item here has not been designed, estimated or committed to. When one graduates, it becomes a spec, and its entry here links to it and moves to the closed list.

**Rules that keep it honest**
- Every item states **what it costs to ignore**. An item with no stated cost is an opinion, not a backlog item.
- Every item states **what would trigger doing it**, so "later" has a definition.
- **Evidence is labelled**: measured, reproduced, or read in the code. Do not let a code reading become an observed failure through retelling.
- If it needs a schema change, a new dependency or a security review, **it is a spec**. Move it out.
- **Closed entries move** to the *Closed* section at the bottom (or a separate `open-items-closed.md` once it grows), whole, in the PR that closes them. Every entry above *Closed* is open work.

**Check this file before planning any build.**

---

## Deferred by decision

These are not oversights. Someone weighed them and chose to wait.

<!--
### <Short title>
- **Spec:** <the spec that deferred it, or none>
- **What:** <the issue, with file:line where it lives>
- **Evidence:** <measured / reproduced / read in the code, and when>
- **Cost of ignoring:** <what goes wrong, for whom, how often>
- **Trigger:** <the event or condition that makes it worth doing>
- **Decided:** <YYYY-MM-DD, by whom>
-->

## Known issues

<!-- Same shape as above. -->

## Closed

<!-- Moved here whole, with how and when it closed. -->
