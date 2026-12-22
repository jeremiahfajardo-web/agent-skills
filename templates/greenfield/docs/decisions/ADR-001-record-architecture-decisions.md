# ADR-001: Record architecture decisions

## Status
Accepted

## Date
{{TODAY}}

## Context
Decisions made at the start of a project are the ones nobody remembers the reason for a year later. Coding agents make it worse: each session starts without the history, and will happily re-argue a settled choice or undo it. Chat logs and agent memory are not shared between people or machines.

## Decision
Record each significant decision as an ADR in `docs/decisions/`, numbered in sequence (`ADR-NNN-short-title.md`), in the format the `documentation-and-adrs` skill uses: Status, Date, Context, Decision, Alternatives Considered, Consequences.

A decision is significant when someone could reasonably re-argue it later: a framework, a database, an auth model, an API style, a hosting choice, a rule that trades one quality for another.

ADRs are append-only. A changed decision gets a new ADR that supersedes the old one; the old one's status becomes `Superseded by ADR-NNN`, and nothing else in it changes.

## Alternatives Considered

### Decisions recorded only in specs
- Pros: no extra file.
- Cons: a spec is about one change and is archived when Done; the decision is then hard to find.
- Rejected: a spec links to the ADR instead.

### No written record
- Rejected: this is the failure this ADR exists to prevent.

## Consequences
- `docs/architecture.md` → *Key decisions* lists each ADR in one line.
- The rules files (`AGENTS.md`, `CLAUDE.md`) state current rules; the reasons for architectural ones live here.
- Writing an ADR takes minutes. Re-arguing an undocumented decision takes much longer.
