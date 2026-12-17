# Coding style

The code rules for {{PROJECT_NAME}}. The formatter and linter settle layout, so nothing here restates them. These are the rules a tool cannot check. The method behind most of them is in the agent-skills skills (`code-review-and-quality`, `code-simplification`, `api-and-interface-design`, `observability-and-instrumentation`). This file records this project's choices.

Fill in the stack-specific section when the stack is chosen. Keep one real code example per rule rather than a paragraph describing it.

## Comments

- A comment says **why**, never what. If code needs a comment to explain what it does, rename or split it.
- Every module starts with a short header: what it is responsible for, and what it deliberately is not.
- A non-obvious constant carries its reason and, if it was tuned, what it was measured against.
- Don't comment out code; delete it. Git keeps it.

## Module and function structure

- **One responsibility per module.** When a module's description needs "and", split it.
- **A function over about 100 lines is a signal to split**, and a function that needs a second level of nested loops usually is one.
- **Transport calls business logic; it does not contain it.** A route handler validates, calls a service, and shapes the response.
- **A stateful, multi-step loop is a class**, not a function with flags.
- **Pure where possible.** Prompt builders, formatters and parsers take input and return output, with no I/O.
- **Before adding a file next to one that is already near these limits, split that one first**, in the same PR, and say so in the spec's plan.

## Errors and logging

- **Handle the error where you can do something about it.** Otherwise let it propagate to the one place that logs unexpected errors.
- **Sanitize before you store.** Never log a raw exception message without redacting connection strings, tokens, secrets and personal data first. A driver error can contain a connection string.
- **A user-facing failure gets a fixed message and a reference id**, never exception text. The reference finds the logged detail.
- **Every logged error is findable:** it carries the most specific correlator available (request id, user id, job id).
- **Logs are evidence, not debugging output.** Structured fields, a stable event name, no `print`.
- **Fail closed.** When an authorization check or a validation step cannot decide, deny.

## Data

- **Resolve records by id, never by a display string.** Names collide and change.
- **Every user-owned table has an owner id and a soft-delete column**, unless a spec records why not.
- **Schema changes go through migrations only**, and every migration has a down step, or says why it refuses.
- **Lists are searched, sorted and paged on the server**, with a fixed allowlist of sort keys.
- **Parameters, never string building, for queries.** A sort key or column name comes from a fixed table, never from input.

## Settings, clocks and constants

- **Settings come from one config module**, validated at startup. A missing required setting stops the app at boot, not at first use.
- **Time comes from an injectable clock**, so tests can control it. Store UTC; convert at the edge.
- **No magic numbers.** A constant has a name, and a tuned one has its calibration note.

## Stack-specific conventions

<Fill in when the stack is chosen: framework patterns (dependency injection, app factory, state
management), naming, directory conventions, styling rules (design tokens, no hard-coded colours),
and one example file that shows the house style. Link the linter and formatter config rather than
restating it.>

## Deliberate exceptions

<A rule this project chose not to follow, why, and the bar any future exception has to clear.>
