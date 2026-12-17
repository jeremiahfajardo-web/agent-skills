# {{PROJECT_NAME}}

<One paragraph: what it does, for whom, and why it exists.>

## Quick start

```bash
cp .env.example .env        # then fill in the values
<install command>
<run command>
```

Requirements: <runtime and version, database, anything else installed on the machine>.

One-time setup per clone:

```bash
pip install pre-commit && pre-commit install   # gitleaks secret scan on every commit
```

## Development

| Task | Command |
|---|---|
| Run locally | `<command>` |
| Tests | `<command>` |
| Every local check | `node scripts/local-ci.mjs` |

New work starts with a spec: see [docs/working-agreements.md](docs/working-agreements.md) → *Requirements*. Agents read [AGENTS.md](AGENTS.md) (Claude Code reads [CLAUDE.md](CLAUDE.md), which imports it).

## Documentation

| Doc | What it holds |
|---|---|
| [AGENTS.md](AGENTS.md) | The project rules, one line each |
| [CONSTRAINTS.md](CONSTRAINTS.md) | The quality bar, with numbers and the checks behind them |
| [docs/working-agreements.md](docs/working-agreements.md) | How the work is done, and the reason for each rule |
| [docs/architecture.md](docs/architecture.md) | How it is built, today |
| [docs/coding-style.md](docs/coding-style.md) | Code rules no linter checks |
| [docs/security-review.md](docs/security-review.md) | Security posture and the per-spec checklist |
| [docs/access-matrix.md](docs/access-matrix.md) | Who may do what |
| [docs/spec-template.md](docs/spec-template.md) | The lifecycle sections every spec carries |
| [docs/open-items.md](docs/open-items.md) | Known issues and deferrals, with cost and trigger |
| [docs/decisions/](docs/decisions/) | Architecture decision records |
| [docs/runbooks/](docs/runbooks/) | Rollback, secrets rotation |
| [docs/specs/](docs/specs/) | Done and cancelled specs |

## Security

See [SECURITY.md](SECURITY.md) to report a vulnerability.
