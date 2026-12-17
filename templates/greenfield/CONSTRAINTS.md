# Constraints

Last reviewed: {{TODAY}} by <owner>

This project's quality bar, with numbers. Run `/constraints` (`constraint-driven-development`) to fill in the numbered dimensions once the stack is chosen; until then only the floor applies. Every number carries its reason, and every dimension names the command that produces the verdict. A number with no command is an aspiration, not a constraint.

`scripts/local-ci.mjs` mirrors the *Checked by* column in its `STACK_CHECKS` list. If the two disagree, this file wins.

## Floor (always enforced, no setup required)

- No new suppression comments: `@ts-ignore`, `eslint-disable`, `# noqa`, `# type: ignore`, `nosemgrep`, `istanbul ignore`, `gitleaks:allow` (a justified one goes through an Exceptions row)
- No unimplemented stubs: `throw new Error("Not implemented")`, empty `catch {}`
- No skipped, focused or deleted tests without a reason in the commit message
- No secrets in source
- This file does not get weakened to make a change pass

Checked by `node scripts/floor-guard.mjs` (in `local-ci.mjs` and CI on every PR) and gitleaks (pre-commit and CI).

## Enforced with numbers

| Dimension | Rule | Checked by | Runs at |
|-----------|------|-----------|---------|
| Secrets | No secrets in source | `gitleaks dir . --redact` | pre-commit, CI |
| Security: code | No finding the PR adds | `semgrep scan --config p/default --baseline-commit <base>` | CI |
| Security: deps | No known vulnerability, unless a dated entry in `osv-scanner.toml` lets it through | `osv-scanner scan source -r .` | CI on manifest change, weekly |
| <Lint> | <Zero errors from our config> | `<command>` | every edit, CI |
| <Types> | <Zero type errors> | `<command>` | every edit, CI |
| <Coverage> | <Changed lines ≥ 80% covered> | `<command>` | task end, CI |

## Measured, not yet enforced

| Metric | Today | Direction |
|--------|-------|-----------|
| <Project coverage> | <measure it> | must not fall |

## Exceptions

| ID | Rule | Path | Reason | Owner | Expires |
|----|------|------|--------|-------|---------|
