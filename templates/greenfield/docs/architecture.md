# Architecture

How {{PROJECT_NAME}} is built, as it is today. This is a current-state document: it describes what the code does now, in present tense. The history of how it got here lives in the specs (`docs/specs/`) and the decisions (`docs/decisions/`).

**Conventions.** Every claim here is checkable in the code; cite the file where it helps. When a change makes a sentence here false, the same PR fixes the sentence. A section with nothing to say yet keeps its heading and says so.

## 1. Context

<One paragraph and one diagram: the app, its users, and the external systems it talks to.>

```
<user> → <frontend> → <backend> → <database>
                         ↘ <external API / queue / model>
```

## 2. Components

| Component | Responsibility | Code | Talks to |
|---|---|---|---|
| <name> | <one line> | `<path>` | <components / external> |

## 3. Data model

<The main entities, their relationships, and who owns each row. Link the migration folder. Note
the conventions every table follows (ids, timestamps, owner id, soft delete).>

## 4. Key flows

<For each flow that matters, the data flow from entry point to storage and back, in the form the
specs use: `Caller → function() → dependency → response shape`.>

## 5. Security data-flow map

Where untrusted data enters, which trust boundaries it crosses, and which control sits at each one. [security-review.md](security-review.md) holds the posture; this section is the map.

| Entry point | Data | Boundary crossed | Control | Where enforced |
|---|---|---|---|---|
| <route / upload / webhook> | <what> | <e.g. internet → app> | <validation, auth, rate limit> | `<file>` |

### Known gaps: no control today

<What is exposed, and the open-items entry that tracks it.>

## 6. Environments and deployment

| Environment | Where it runs | How it deploys | Config source |
|---|---|---|---|
| local | <machine> | <command> | `.env` (from `.env.example`) |
| <staging / production> | <host> | <pipeline> | <secret store> |

## 7. Key decisions

One line each, linking the ADR that holds the reasoning.

- [ADR-001](decisions/ADR-001-record-architecture-decisions.md): record architecture decisions as ADRs.
