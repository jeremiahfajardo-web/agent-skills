# Access matrix: who may do what

The source of truth for authorization: every actor, every surface (route, job, command, tool), and what each actor may do on each one. **Build from it; do not re-derive it per feature.** Each cell is a decision, with its reason recorded once here.

Create the first rows with the first route that needs a signed-in user. Until then this file stays as a skeleton, and [security-review.md](security-review.md)'s posture says "no authentication yet".

## Rules

- **A new surface needs a row in the same PR that adds it.** A route nobody rowed is a route nobody decided on.
- **This file records what was decided, not what the code enforces.** Keep the gap visible in *Enforced vs. declared* below, and give each gap an open-items entry.
- **If the app calls a model, the model never gets a column.** It acts as the user who asked and inherits that user's permissions, so a scope travels in the server-side context, never in a field the model can fill in.
- Changing a cell is a decision: say who decided it and when.

## Actors

| Actor | Who | How identified |
|---|---|---|
| anonymous | anyone | no session |
| <user> | <signed-in user> | <session / token> |
| <admin> | <operator> | <role, and where it is checked> |

## Surfaces

| Surface | anonymous | <user> | <admin> | Notes / decided |
|---|---|---|---|---|
| `GET /health` | allow | allow | allow | no data returned |
| `<METHOD /path>` | deny | own rows only | all | <YYYY-MM-DD, reason> |

## Enforced vs. declared

| Surface | Declared | Enforced by | Test that proves it |
|---|---|---|---|
| `<METHOD /path>` | own rows only | `<file:function>` | `<test name>` |
